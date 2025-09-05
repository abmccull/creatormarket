"""
Main matching service that orchestrates all ML operations
"""
import asyncio
import random
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Any
import logging
from uuid import uuid4

from models.schemas import (
    CreatorProfile, BrandProfile, MatchScore, BatchMatchResult,
    AudienceDemographics, EngagementMetrics, BrandICP,
    ContentCategory, IndustryCategory, Platform
)
from models.matching_engine import MatchingEngine
from services.cache_service import CacheService
from services.backend_client import BackendClient
from config.settings import settings

logger = logging.getLogger(__name__)


class MatchingService:
    """Main service for ML-powered creator-brand matching"""
    
    def __init__(self, cache_service: CacheService):
        self.cache_service = cache_service
        self.backend_client = BackendClient()
        self.matching_engine = MatchingEngine()
        self._is_ready = False
        
        # Performance tracking
        self.stats = {
            "total_matches_calculated": 0,
            "cache_hits": 0,
            "cache_misses": 0,
            "avg_calculation_time_ms": 0.0,
            "last_reset": datetime.utcnow()
        }
    
    async def initialize(self):
        """Initialize the matching service"""
        try:
            # Initialize backend client
            await self.backend_client.initialize()
            
            # Warm up the matching engine (load models, etc.)
            await self._warm_up_models()
            
            self._is_ready = True
            logger.info("Matching service initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize matching service: {e}")
            raise
    
    def is_ready(self) -> bool:
        """Check if the service is ready to handle requests"""
        return self._is_ready
    
    async def _warm_up_models(self):
        """Warm up ML models with dummy data"""
        try:
            # Create dummy profiles for model warm-up
            dummy_creator = self.create_mock_creator()
            dummy_brand = self.create_mock_brand()
            
            # Run a dummy calculation to initialize models
            await self.matching_engine.calculate_match_score(dummy_creator, dummy_brand)
            
            logger.info("ML models warmed up successfully")
            
        except Exception as e:
            logger.warning(f"Model warm-up failed: {e}")
    
    async def calculate_match_score(self, creator_id: str, brand_id: str) -> MatchScore:
        """Calculate match score between creator and brand"""
        start_time = datetime.utcnow()
        
        # Check cache first
        cached_score = await self.cache_service.get_match_score(creator_id, brand_id)
        if cached_score:
            self.stats["cache_hits"] += 1
            logger.debug(f"Using cached match score for {creator_id}-{brand_id}")
            return MatchScore(**cached_score)
        
        self.stats["cache_misses"] += 1
        
        # Get profiles
        creator_profile = await self._get_creator_profile(creator_id)
        brand_profile = await self._get_brand_profile(brand_id)
        
        if not creator_profile or not brand_profile:
            raise ValueError("Creator or brand profile not found")
        
        # Calculate match score
        match_score = await self.matching_engine.calculate_match_score(
            creator_profile, brand_profile
        )
        
        # Cache the result
        await self.cache_service.set_match_score(
            creator_id, brand_id, match_score.dict()
        )
        
        # Update stats
        self.stats["total_matches_calculated"] += 1
        calculation_time = (datetime.utcnow() - start_time).total_seconds() * 1000
        self.stats["avg_calculation_time_ms"] = (
            (self.stats["avg_calculation_time_ms"] * (self.stats["total_matches_calculated"] - 1) +
             calculation_time) / self.stats["total_matches_calculated"]
        )
        
        return match_score
    
    async def get_batch_matches(
        self, 
        user_id: str, 
        user_type: str,
        limit: int = 50,
        filters: Optional[Dict[str, Any]] = None
    ) -> BatchMatchResult:
        """Get batch match recommendations for a user"""
        start_time = datetime.utcnow()
        
        # Check cache first
        cached_result = await self.cache_service.get_batch_recommendations(user_id, user_type)
        if cached_result and len(cached_result.get("matches", [])) >= limit:
            logger.debug(f"Using cached batch recommendations for {user_id}")
            matches = cached_result["matches"][:limit]
            return BatchMatchResult(
                user_id=user_id,
                matches=[MatchScore(**match) for match in matches],
                total_candidates=cached_result.get("total_candidates", len(matches)),
                computation_time_ms=0,
                cached=True
            )
        
        # Get fresh recommendations
        if user_type == "creator":
            user_profile = await self._get_creator_profile(user_id)
            candidates = await self._get_brand_candidates(filters)
            matches = await self.matching_engine.batch_calculate_scores(
                user_profile, candidates, is_creator_requesting=True
            )
        elif user_type == "brand":
            user_profile = await self._get_brand_profile(user_id)
            candidates = await self._get_creator_candidates(filters)
            matches = await self.matching_engine.batch_calculate_scores(
                user_profile, candidates, is_creator_requesting=False
            )
        else:
            raise ValueError("user_type must be 'creator' or 'brand'")
        
        if not user_profile:
            raise ValueError(f"User profile not found for {user_id}")
        
        # Sort by overall score
        matches.sort(key=lambda x: x.overall_score, reverse=True)
        
        # Limit results
        limited_matches = matches[:limit]
        
        # Cache the result
        cache_data = {
            "matches": [match.dict() for match in matches],
            "total_candidates": len(candidates),
            "generated_at": datetime.utcnow().isoformat()
        }
        await self.cache_service.set_batch_recommendations(user_id, user_type, cache_data)
        
        # Calculate computation time
        computation_time = int((datetime.utcnow() - start_time).total_seconds() * 1000)
        
        return BatchMatchResult(
            user_id=user_id,
            matches=limited_matches,
            total_candidates=len(candidates),
            computation_time_ms=computation_time,
            cached=False
        )
    
    async def get_recommendations(
        self, 
        user_id: str, 
        user_type: str,
        limit: int = 20
    ) -> List[Dict[str, Any]]:
        """Get personalized recommendations for a user"""
        batch_result = await self.get_batch_matches(user_id, user_type, limit)
        
        recommendations = []
        for match in batch_result.matches:
            # Add recommendation metadata
            rec = {
                "match_score": match.dict(),
                "recommendation_reasons": self._generate_recommendation_reasons(match),
                "confidence": match.confidence_level,
                "priority": self._calculate_recommendation_priority(match)
            }
            recommendations.append(rec)
        
        return recommendations
    
    def _generate_recommendation_reasons(self, match: MatchScore) -> List[str]:
        """Generate human-readable recommendation reasons"""
        reasons = []
        
        if match.audience_fit_score > 80:
            reasons.append("Excellent audience demographic alignment")
        elif match.audience_fit_score > 60:
            reasons.append("Good audience demographic fit")
        
        if match.content_alignment_score > 80:
            reasons.append("Strong content-brand alignment")
        elif match.content_alignment_score > 60:
            reasons.append("Moderate content-brand alignment")
        
        if match.roi_potential_score > 80:
            reasons.append("High ROI potential")
        elif match.roi_potential_score > 60:
            reasons.append("Good ROI potential")
        
        # Add specific insights from breakdown
        if match.demographic_match.get("age_fit", 0) > 0.8:
            reasons.append("Perfect age demographic match")
        
        if match.content_match.get("semantic_similarity", 0) > 0.8:
            reasons.append("High semantic content similarity")
        
        if match.content_match.get("industry_alignment", 0) > 0.8:
            reasons.append("Perfect industry alignment")
        
        return reasons[:3]  # Limit to top 3 reasons
    
    def _calculate_recommendation_priority(self, match: MatchScore) -> str:
        """Calculate recommendation priority level"""
        if match.overall_score > 85 and match.confidence_level > 0.8:
            return "high"
        elif match.overall_score > 70 and match.confidence_level > 0.6:
            return "medium"
        else:
            return "low"
    
    async def _get_creator_profile(self, creator_id: str) -> Optional[CreatorProfile]:
        """Get creator profile from cache or backend"""
        # Check cache first
        cached_profile = await self.cache_service.get_creator_profile(creator_id)
        if cached_profile:
            return CreatorProfile(**cached_profile)
        
        # Fetch from backend
        try:
            profile_data = await self.backend_client.get_creator_profile(creator_id)
            if profile_data:
                profile = CreatorProfile(**profile_data)
                # Cache the profile
                await self.cache_service.set_creator_profile(creator_id, profile.dict())
                return profile
        except Exception as e:
            logger.error(f"Error fetching creator profile {creator_id}: {e}")
        
        return None
    
    async def _get_brand_profile(self, brand_id: str) -> Optional[BrandProfile]:
        """Get brand profile from cache or backend"""
        # Check cache first
        cached_profile = await self.cache_service.get_brand_profile(brand_id)
        if cached_profile:
            return BrandProfile(**cached_profile)
        
        # Fetch from backend
        try:
            profile_data = await self.backend_client.get_brand_profile(brand_id)
            if profile_data:
                profile = BrandProfile(**profile_data)
                # Cache the profile
                await self.cache_service.set_brand_profile(brand_id, profile.dict())
                return profile
        except Exception as e:
            logger.error(f"Error fetching brand profile {brand_id}: {e}")
        
        return None
    
    async def _get_creator_candidates(self, filters: Optional[Dict[str, Any]] = None) -> List[CreatorProfile]:
        """Get creator candidates for matching"""
        try:
            candidates_data = await self.backend_client.get_creator_candidates(filters)
            candidates = []
            
            for data in candidates_data:
                try:
                    candidate = CreatorProfile(**data)
                    candidates.append(candidate)
                except Exception as e:
                    logger.warning(f"Invalid creator candidate data: {e}")
                    continue
            
            return candidates
            
        except Exception as e:
            logger.error(f"Error fetching creator candidates: {e}")
            # Return mock candidates for development
            return [self.create_mock_creator() for _ in range(10)]
    
    async def _get_brand_candidates(self, filters: Optional[Dict[str, Any]] = None) -> List[BrandProfile]:
        """Get brand candidates for matching"""
        try:
            candidates_data = await self.backend_client.get_brand_candidates(filters)
            candidates = []
            
            for data in candidates_data:
                try:
                    candidate = BrandProfile(**data)
                    candidates.append(candidate)
                except Exception as e:
                    logger.warning(f"Invalid brand candidate data: {e}")
                    continue
            
            return candidates
            
        except Exception as e:
            logger.error(f"Error fetching brand candidates: {e}")
            # Return mock candidates for development
            return [self.create_mock_brand() for _ in range(10)]
    
    # Cache warming methods
    async def warm_cache_for_user(self, user_id: str, user_type: str):
        """Warm cache for a specific user"""
        try:
            await self.get_batch_matches(user_id, user_type, limit=100)
            logger.info(f"Cache warmed for user {user_id} ({user_type})")
        except Exception as e:
            logger.error(f"Failed to warm cache for user {user_id}: {e}")
    
    async def warm_cache_batch(self, user_ids: List[str]):
        """Warm cache for multiple users"""
        if not user_ids:
            # Warm cache for all users
            try:
                all_users = await self.backend_client.get_all_user_ids()
                user_ids = all_users
            except Exception as e:
                logger.error(f"Failed to get all user IDs: {e}")
                return
        
        tasks = []
        for user_id in user_ids:
            # Determine user type (simplified - in production, get from backend)
            user_type = "creator"  # Default, should be determined from backend
            tasks.append(self.warm_cache_for_user(user_id, user_type))
        
        # Run cache warming concurrently
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        success_count = sum(1 for r in results if not isinstance(r, Exception))
        logger.info(f"Cache warming completed: {success_count}/{len(user_ids)} successful")
    
    # Analytics methods
    async def get_match_quality_metrics(self) -> Dict[str, Any]:
        """Get match quality analytics"""
        try:
            # In production, these would come from actual data analysis
            return {
                "average_match_score": 72.5,
                "score_distribution": {
                    "0-20": 5,
                    "21-40": 15,
                    "41-60": 25,
                    "61-80": 35,
                    "81-100": 20
                },
                "top_matching_categories": [
                    {"category": "tech", "avg_score": 78.2},
                    {"category": "fitness", "avg_score": 75.8},
                    {"category": "lifestyle", "avg_score": 73.1}
                ],
                "match_acceptance_rate": 0.34,
                "calculation_stats": self.stats
            }
        except Exception as e:
            logger.error(f"Error calculating match quality metrics: {e}")
            return {"error": str(e)}
    
    async def get_model_performance(self) -> Dict[str, Any]:
        """Get ML model performance metrics"""
        return {
            "semantic_model": {
                "model_name": settings.SENTENCE_TRANSFORMER_MODEL,
                "embedding_dimension": 384,
                "avg_inference_time_ms": 12.5
            },
            "roi_model": {
                "model_version": "mock_v1.0",
                "accuracy": 0.73,
                "precision": 0.68,
                "recall": 0.71
            },
            "matching_engine": {
                "total_calculations": self.stats["total_matches_calculated"],
                "avg_time_ms": self.stats["avg_calculation_time_ms"],
                "cache_hit_rate": (
                    self.stats["cache_hits"] / 
                    (self.stats["cache_hits"] + self.stats["cache_misses"])
                    if (self.stats["cache_hits"] + self.stats["cache_misses"]) > 0 else 0
                )
            }
        }
    
    # Model management (placeholders for production)
    async def retrain_models(self, model_type: str = "all"):
        """Trigger model retraining (placeholder)"""
        try:
            logger.info(f"Model retraining triggered for: {model_type}")
            
            # In production, this would:
            # 1. Fetch recent matching data
            # 2. Retrain models with new data
            # 3. Validate model performance
            # 4. Deploy new models if performance improved
            
            # For now, just simulate the process
            await asyncio.sleep(1)  # Simulate training time
            
            logger.info(f"Model retraining completed for: {model_type}")
            
        except Exception as e:
            logger.error(f"Model retraining failed: {e}")
    
    # Mock data generation for development/testing
    def create_mock_creator(self) -> CreatorProfile:
        """Create a mock creator profile for testing"""
        creator_id = str(uuid4())
        
        # Random demographics
        age_dist = [random.random() for _ in range(5)]
        age_sum = sum(age_dist)
        age_dist = [x / age_sum for x in age_dist]
        
        gender_dist = [random.random() for _ in range(3)]
        gender_sum = sum(gender_dist)
        gender_dist = [x / gender_sum for x in gender_dist]
        
        location_dist = [random.random() for _ in range(4)]
        location_sum = sum(location_dist)
        location_dist = [x / location_sum for x in location_dist]
        
        return CreatorProfile(
            user_id=creator_id,
            username=f"creator_{creator_id[:8]}",
            bio=f"Content creator focused on {random.choice(['tech', 'lifestyle', 'fitness'])}",
            platforms={
                Platform.YOUTUBE: f"youtube_handle_{creator_id[:8]}",
                Platform.TIKTOK: f"tiktok_handle_{creator_id[:8]}"
            },
            content_categories=random.choices(list(ContentCategory), k=2),
            content_themes=[
                f"theme_{i}" for i in range(random.randint(2, 5))
            ],
            content_summary="AI-generated content summary",
            demographics=AudienceDemographics(
                age_18_24=age_dist[0],
                age_25_34=age_dist[1],
                age_35_44=age_dist[2],
                age_45_54=age_dist[3],
                age_55_plus=age_dist[4],
                gender_male=gender_dist[0],
                gender_female=gender_dist[1],
                gender_other=gender_dist[2],
                location_us=location_dist[0],
                location_eu=location_dist[1],
                location_asia=location_dist[2],
                location_other=location_dist[3]
            ),
            engagement=EngagementMetrics(
                follower_count=random.randint(1000, 1000000),
                avg_views=random.uniform(500, 100000),
                avg_likes=random.uniform(50, 10000),
                avg_comments=random.uniform(10, 1000),
                engagement_rate=random.uniform(0.01, 0.15),
                growth_rate=random.uniform(-0.05, 0.20),
                video_frequency=random.uniform(1, 7)
            ),
            equity_range_min=random.uniform(0.001, 0.01),
            equity_range_max=random.uniform(0.01, 0.05),
            preferred_industries=random.choices(list(IndustryCategory), k=3),
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
    
    def create_mock_brand(self) -> BrandProfile:
        """Create a mock brand profile for testing"""
        brand_id = str(uuid4())
        
        return BrandProfile(
            user_id=brand_id,
            company_name=f"Brand Corp {brand_id[:8]}",
            description=f"Innovative {random.choice(['SaaS', 'e-commerce', 'fintech'])} company",
            industry=random.choice(list(IndustryCategory)),
            business_model=random.choice(["B2B", "B2C", "marketplace"]),
            ideal_customer_profile=BrandICP(
                target_age_ranges=["25-34", "35-44"],
                target_genders=["female", "male"],
                target_locations=["us", "eu"],
                interests=["tech", "productivity", "lifestyle"],
                pain_points=["time management", "efficiency", "cost"],
                buying_behavior={"price_sensitive": True, "research_heavy": False}
            ),
            target_keywords=["productivity", "efficiency", "innovation"],
            brand_values=["innovation", "quality", "customer-first"],
            funding_stage=random.choice(["seed", "series_a", "series_b"]),
            funding_amount=random.uniform(100000, 10000000),
            equity_budget_min=random.uniform(0.001, 0.01),
            equity_budget_max=random.uniform(0.01, 0.05),
            product_category=random.choice(["software", "hardware", "service"]),
            price_range="$10-$100/month",
            launch_stage=random.choice(["pre-launch", "beta", "launched"]),
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )