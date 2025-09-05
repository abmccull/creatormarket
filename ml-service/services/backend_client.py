"""
HTTP client for communicating with the main Node.js backend service
"""
import asyncio
from typing import List, Dict, Optional, Any
import httpx
import logging
from datetime import datetime

from config.settings import settings

logger = logging.getLogger(__name__)


class BackendClient:
    """HTTP client for backend API communication"""
    
    def __init__(self):
        self.base_url = settings.BACKEND_SERVICE_URL
        self.api_key = settings.API_KEY
        self.client: Optional[httpx.AsyncClient] = None
        self._is_initialized = False
    
    async def initialize(self):
        """Initialize the HTTP client"""
        try:
            # Create async HTTP client with timeout and retry configuration
            timeout = httpx.Timeout(10.0, connect=5.0)
            limits = httpx.Limits(max_keepalive_connections=20, max_connections=100)
            
            self.client = httpx.AsyncClient(
                base_url=self.base_url,
                timeout=timeout,
                limits=limits,
                headers={
                    "Content-Type": "application/json",
                    "User-Agent": f"ML-Service/{settings.VERSION}",
                    **({"Authorization": f"Bearer {self.api_key}"} if self.api_key else {})
                }
            )
            
            # Test connection
            await self._health_check()
            self._is_initialized = True
            
            logger.info(f"Backend client initialized for {self.base_url}")
            
        except Exception as e:
            logger.error(f"Failed to initialize backend client: {e}")
            # Don't raise to allow service to start in development mode
    
    async def close(self):
        """Close the HTTP client"""
        if self.client:
            await self.client.aclose()
        self._is_initialized = False
        logger.info("Backend client closed")
    
    async def _health_check(self) -> bool:
        """Check if backend service is healthy"""
        try:
            if not self.client:
                return False
                
            response = await self.client.get("/health")
            return response.status_code == 200
            
        except Exception as e:
            logger.warning(f"Backend health check failed: {e}")
            return False
    
    async def _make_request(
        self, 
        method: str, 
        endpoint: str, 
        data: Optional[Dict] = None,
        params: Optional[Dict] = None,
        retries: int = 2
    ) -> Optional[Dict]:
        """Make HTTP request with retry logic"""
        if not self.client or not self._is_initialized:
            logger.warning("Backend client not initialized, returning mock data")
            return None
        
        for attempt in range(retries + 1):
            try:
                if method.upper() == "GET":
                    response = await self.client.get(endpoint, params=params)
                elif method.upper() == "POST":
                    response = await self.client.post(endpoint, json=data, params=params)
                elif method.upper() == "PUT":
                    response = await self.client.put(endpoint, json=data, params=params)
                elif method.upper() == "DELETE":
                    response = await self.client.delete(endpoint, params=params)
                else:
                    raise ValueError(f"Unsupported HTTP method: {method}")
                
                response.raise_for_status()
                return response.json() if response.content else {}
                
            except httpx.TimeoutException:
                logger.warning(f"Timeout on {method} {endpoint} (attempt {attempt + 1})")
                if attempt == retries:
                    return None
                await asyncio.sleep(0.5 * (attempt + 1))  # Exponential backoff
                
            except httpx.HTTPStatusError as e:
                logger.error(f"HTTP {e.response.status_code} on {method} {endpoint}: {e}")
                if e.response.status_code < 500 or attempt == retries:
                    return None
                await asyncio.sleep(0.5 * (attempt + 1))
                
            except Exception as e:
                logger.error(f"Error on {method} {endpoint}: {e}")
                if attempt == retries:
                    return None
                await asyncio.sleep(0.5 * (attempt + 1))
        
        return None
    
    # Creator-related methods
    async def get_creator_profile(self, creator_id: str) -> Optional[Dict]:
        """Get creator profile from backend"""
        try:
            response = await self._make_request("GET", f"/api/creators/{creator_id}")
            if response:
                # Transform backend data to ML service format
                return self._transform_creator_profile(response)
            return None
            
        except Exception as e:
            logger.error(f"Error getting creator profile {creator_id}: {e}")
            return None
    
    async def get_creator_candidates(self, filters: Optional[Dict] = None) -> List[Dict]:
        """Get list of creator candidates for matching"""
        try:
            params = {}
            if filters:
                # Transform filters for backend API
                if "min_followers" in filters:
                    params["min_followers"] = filters["min_followers"]
                if "content_categories" in filters:
                    params["categories"] = ",".join(filters["content_categories"])
                if "engagement_rate" in filters:
                    params["min_engagement"] = filters["engagement_rate"]
            
            response = await self._make_request("GET", "/api/creators", params=params)
            if response and "creators" in response:
                return [
                    self._transform_creator_profile(creator) 
                    for creator in response["creators"]
                ]
            return []
            
        except Exception as e:
            logger.error(f"Error getting creator candidates: {e}")
            return []
    
    def _transform_creator_profile(self, backend_data: Dict) -> Dict:
        """Transform backend creator data to ML service format"""
        try:
            # Map backend fields to ML service schema
            transformed = {
                "user_id": backend_data.get("user_id") or backend_data.get("id"),
                "username": backend_data.get("username", ""),
                "bio": backend_data.get("bio", ""),
                "platforms": self._parse_platforms(backend_data.get("social_accounts", {})),
                "content_categories": self._parse_content_categories(backend_data.get("content_categories", [])),
                "content_themes": backend_data.get("content_themes", []),
                "content_summary": backend_data.get("ai_summary", ""),
                "demographics": self._parse_demographics(backend_data.get("audience_demographics", {})),
                "engagement": self._parse_engagement_metrics(backend_data.get("engagement_metrics", {})),
                "equity_range_min": backend_data.get("equity_preferences", {}).get("min", 0.001),
                "equity_range_max": backend_data.get("equity_preferences", {}).get("max", 0.05),
                "preferred_industries": backend_data.get("preferred_industries", []),
                "created_at": backend_data.get("created_at", datetime.utcnow().isoformat()),
                "updated_at": backend_data.get("updated_at", datetime.utcnow().isoformat())
            }
            return transformed
            
        except Exception as e:
            logger.error(f"Error transforming creator profile: {e}")
            raise
    
    # Brand-related methods
    async def get_brand_profile(self, brand_id: str) -> Optional[Dict]:
        """Get brand profile from backend"""
        try:
            response = await self._make_request("GET", f"/api/brands/{brand_id}")
            if response:
                # Transform backend data to ML service format
                return self._transform_brand_profile(response)
            return None
            
        except Exception as e:
            logger.error(f"Error getting brand profile {brand_id}: {e}")
            return None
    
    async def get_brand_candidates(self, filters: Optional[Dict] = None) -> List[Dict]:
        """Get list of brand candidates for matching"""
        try:
            params = {}
            if filters:
                # Transform filters for backend API
                if "industry" in filters:
                    params["industry"] = filters["industry"]
                if "funding_stage" in filters:
                    params["funding_stage"] = filters["funding_stage"]
                if "equity_budget" in filters:
                    params["min_equity_budget"] = filters["equity_budget"]
            
            response = await self._make_request("GET", "/api/brands", params=params)
            if response and "brands" in response:
                return [
                    self._transform_brand_profile(brand) 
                    for brand in response["brands"]
                ]
            return []
            
        except Exception as e:
            logger.error(f"Error getting brand candidates: {e}")
            return []
    
    def _transform_brand_profile(self, backend_data: Dict) -> Dict:
        """Transform backend brand data to ML service format"""
        try:
            # Map backend fields to ML service schema
            transformed = {
                "user_id": backend_data.get("user_id") or backend_data.get("id"),
                "company_name": backend_data.get("company_name", ""),
                "description": backend_data.get("description", ""),
                "industry": backend_data.get("industry", "saas"),
                "business_model": backend_data.get("business_model", "B2B"),
                "ideal_customer_profile": self._parse_icp(backend_data.get("ideal_customer_profile", {})),
                "target_keywords": backend_data.get("target_keywords", []),
                "brand_values": backend_data.get("brand_values", []),
                "funding_stage": backend_data.get("funding_stage", "seed"),
                "funding_amount": backend_data.get("funding_amount"),
                "equity_budget_min": backend_data.get("equity_budget", {}).get("min", 0.001),
                "equity_budget_max": backend_data.get("equity_budget", {}).get("max", 0.05),
                "product_category": backend_data.get("product_category", "software"),
                "price_range": backend_data.get("price_range"),
                "launch_stage": backend_data.get("launch_stage", "launched"),
                "created_at": backend_data.get("created_at", datetime.utcnow().isoformat()),
                "updated_at": backend_data.get("updated_at", datetime.utcnow().isoformat())
            }
            return transformed
            
        except Exception as e:
            logger.error(f"Error transforming brand profile: {e}")
            raise
    
    # User management methods
    async def get_all_user_ids(self) -> List[str]:
        """Get all user IDs for cache warming"""
        try:
            response = await self._make_request("GET", "/api/admin/users", params={"fields": "id"})
            if response and "users" in response:
                return [user["id"] for user in response["users"]]
            return []
            
        except Exception as e:
            logger.error(f"Error getting all user IDs: {e}")
            return []
    
    async def update_match_score(self, creator_id: str, brand_id: str, score: float):
        """Update match score in backend (for analytics)"""
        try:
            data = {
                "creator_id": creator_id,
                "brand_id": brand_id,
                "match_score": score,
                "calculated_at": datetime.utcnow().isoformat()
            }
            await self._make_request("POST", "/api/matches/scores", data=data)
            
        except Exception as e:
            logger.error(f"Error updating match score: {e}")
    
    async def log_match_interaction(
        self, 
        user_id: str, 
        target_id: str, 
        interaction_type: str,
        match_score: Optional[float] = None
    ):
        """Log match interaction for ML model training"""
        try:
            data = {
                "user_id": user_id,
                "target_id": target_id,
                "interaction_type": interaction_type,  # 'view', 'like', 'pass', 'match'
                "match_score": match_score,
                "timestamp": datetime.utcnow().isoformat()
            }
            await self._make_request("POST", "/api/matches/interactions", data=data)
            
        except Exception as e:
            logger.error(f"Error logging match interaction: {e}")
    
    # Helper methods for data transformation
    def _parse_platforms(self, social_accounts: Dict) -> Dict[str, str]:
        """Parse social accounts into platform format"""
        platform_mapping = {
            "youtube": "youtube",
            "tiktok": "tiktok", 
            "instagram": "instagram",
            "twitter": "twitter",
            "podcast": "podcast"
        }
        
        platforms = {}
        for platform, handle in social_accounts.items():
            if platform.lower() in platform_mapping and handle:
                platforms[platform_mapping[platform.lower()]] = handle
        
        return platforms
    
    def _parse_content_categories(self, categories: List[str]) -> List[str]:
        """Parse content categories"""
        valid_categories = [
            "tech", "lifestyle", "beauty", "fitness", "gaming", "education",
            "entertainment", "business", "finance", "food", "travel", "fashion",
            "health", "music", "sports", "art", "science", "politics"
        ]
        
        return [cat.lower() for cat in categories if cat.lower() in valid_categories]
    
    def _parse_demographics(self, demo_data: Dict) -> Dict[str, float]:
        """Parse audience demographics data"""
        return {
            "age_18_24": demo_data.get("age_18_24", 0.2),
            "age_25_34": demo_data.get("age_25_34", 0.3),
            "age_35_44": demo_data.get("age_35_44", 0.25),
            "age_45_54": demo_data.get("age_45_54", 0.15),
            "age_55_plus": demo_data.get("age_55_plus", 0.1),
            "gender_male": demo_data.get("gender_male", 0.45),
            "gender_female": demo_data.get("gender_female", 0.50),
            "gender_other": demo_data.get("gender_other", 0.05),
            "location_us": demo_data.get("location_us", 0.6),
            "location_eu": demo_data.get("location_eu", 0.2),
            "location_asia": demo_data.get("location_asia", 0.15),
            "location_other": demo_data.get("location_other", 0.05)
        }
    
    def _parse_engagement_metrics(self, engagement_data: Dict) -> Dict[str, float]:
        """Parse engagement metrics data"""
        return {
            "follower_count": engagement_data.get("follower_count", 10000),
            "avg_views": engagement_data.get("avg_views", 5000),
            "avg_likes": engagement_data.get("avg_likes", 500),
            "avg_comments": engagement_data.get("avg_comments", 50),
            "engagement_rate": engagement_data.get("engagement_rate", 0.05),
            "growth_rate": engagement_data.get("growth_rate", 0.02),
            "video_frequency": engagement_data.get("video_frequency", 3.0)
        }
    
    def _parse_icp(self, icp_data: Dict) -> Dict[str, Any]:
        """Parse ideal customer profile data"""
        return {
            "target_age_ranges": icp_data.get("target_age_ranges", ["25-34", "35-44"]),
            "target_genders": icp_data.get("target_genders", ["female", "male"]),
            "target_locations": icp_data.get("target_locations", ["us"]),
            "interests": icp_data.get("interests", []),
            "pain_points": icp_data.get("pain_points", []),
            "buying_behavior": icp_data.get("buying_behavior", {})
        }