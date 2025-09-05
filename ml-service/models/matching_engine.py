"""
Core matching engine with semantic analysis and ROI prediction
"""
import asyncio
import numpy as np
import torch
import torch.nn as nn
from typing import List, Dict, Tuple, Optional, Any
from datetime import datetime
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler
import logging
from dataclasses import dataclass

from .schemas import (
    CreatorProfile, BrandProfile, MatchScore, ROIPrediction,
    AudienceDemographics, EngagementMetrics
)
from config.settings import settings, ModelConstants

logger = logging.getLogger(__name__)


@dataclass
class MatchingWeights:
    """Configurable weights for different matching components"""
    audience_fit: float = 0.4
    content_alignment: float = 0.3
    roi_potential: float = 0.3


class SemanticAnalyzer:
    """Handles semantic analysis of content and brand descriptions"""
    
    def __init__(self, model_name: str = None):
        self.model_name = model_name or settings.SENTENCE_TRANSFORMER_MODEL
        self.model = None
        self._load_model()
    
    def _load_model(self):
        """Load the sentence transformer model"""
        try:
            self.model = SentenceTransformer(self.model_name)
            logger.info(f"Loaded sentence transformer model: {self.model_name}")
        except Exception as e:
            logger.error(f"Failed to load sentence transformer model: {e}")
            # Fallback to a simpler model
            self.model = SentenceTransformer('all-MiniLM-L6-v2')
    
    async def get_content_embedding(self, text: str) -> np.ndarray:
        """Get semantic embedding for text content"""
        if not text:
            return np.zeros(384)  # Default embedding dimension
        
        try:
            # Run in thread pool to avoid blocking
            loop = asyncio.get_event_loop()
            embedding = await loop.run_in_executor(
                None, 
                self.model.encode, 
                [text]
            )
            return embedding[0]
        except Exception as e:
            logger.error(f"Failed to generate embedding: {e}")
            return np.zeros(384)
    
    async def calculate_semantic_similarity(self, text1: str, text2: str) -> float:
        """Calculate semantic similarity between two texts"""
        embedding1 = await self.get_content_embedding(text1)
        embedding2 = await self.get_content_embedding(text2)
        
        # Calculate cosine similarity
        similarity = cosine_similarity(
            embedding1.reshape(1, -1), 
            embedding2.reshape(1, -1)
        )[0][0]
        
        return float(similarity)


class AudienceFitCalculator:
    """Calculates audience fit scores between creators and brands"""
    
    def __init__(self):
        self.scaler = MinMaxScaler()
    
    def calculate_demographic_fit(
        self, 
        creator_demographics: AudienceDemographics,
        brand_icp: Dict[str, Any]
    ) -> Tuple[float, Dict[str, float]]:
        """
        Calculate demographic fit score
        Returns: (overall_score, detailed_breakdown)
        """
        breakdown = {}
        total_score = 0.0
        weight_sum = 0.0
        
        # Age fit
        age_score = self._calculate_age_fit(creator_demographics, brand_icp)
        breakdown['age_fit'] = age_score
        total_score += age_score * 0.4
        weight_sum += 0.4
        
        # Gender fit
        gender_score = self._calculate_gender_fit(creator_demographics, brand_icp)
        breakdown['gender_fit'] = gender_score
        total_score += gender_score * 0.3
        weight_sum += 0.3
        
        # Location fit
        location_score = self._calculate_location_fit(creator_demographics, brand_icp)
        breakdown['location_fit'] = location_score
        total_score += location_score * 0.3
        weight_sum += 0.3
        
        overall_score = total_score / weight_sum if weight_sum > 0 else 0.0
        return overall_score, breakdown
    
    def _calculate_age_fit(self, demographics: AudienceDemographics, brand_icp: Dict[str, Any]) -> float:
        """Calculate age demographic fit"""
        target_ages = brand_icp.get('target_age_ranges', [])
        if not target_ages:
            return 0.5  # Neutral score if no preference
        
        # Map age ranges to demographic percentages
        age_mapping = {
            '18-24': demographics.age_18_24,
            '25-34': demographics.age_25_34,
            '35-44': demographics.age_35_44,
            '45-54': demographics.age_45_54,
            '55+': demographics.age_55_plus
        }
        
        total_fit = 0.0
        for target_range in target_ages:
            if target_range in age_mapping:
                total_fit += age_mapping[target_range]
        
        return min(total_fit, 1.0)
    
    def _calculate_gender_fit(self, demographics: AudienceDemographics, brand_icp: Dict[str, Any]) -> float:
        """Calculate gender demographic fit"""
        target_genders = brand_icp.get('target_genders', [])
        if not target_genders:
            return 0.5  # Neutral score if no preference
        
        gender_mapping = {
            'male': demographics.gender_male,
            'female': demographics.gender_female,
            'other': demographics.gender_other
        }
        
        total_fit = 0.0
        for target_gender in target_genders:
            if target_gender.lower() in gender_mapping:
                total_fit += gender_mapping[target_gender.lower()]
        
        return min(total_fit, 1.0)
    
    def _calculate_location_fit(self, demographics: AudienceDemographics, brand_icp: Dict[str, Any]) -> float:
        """Calculate location demographic fit"""
        target_locations = brand_icp.get('target_locations', [])
        if not target_locations:
            return 0.5  # Neutral score if no preference
        
        location_mapping = {
            'us': demographics.location_us,
            'usa': demographics.location_us,
            'united states': demographics.location_us,
            'eu': demographics.location_eu,
            'europe': demographics.location_eu,
            'asia': demographics.location_asia,
            'other': demographics.location_other
        }
        
        total_fit = 0.0
        for target_location in target_locations:
            location_key = target_location.lower()
            if location_key in location_mapping:
                total_fit += location_mapping[location_key]
        
        return min(total_fit, 1.0)


class ROIPredictor:
    """Predicts ROI potential for creator-brand partnerships"""
    
    def __init__(self):
        self.model = self._create_mock_model()
    
    def _create_mock_model(self) -> nn.Module:
        """Create a mock PyTorch model for ROI prediction"""
        class MockROIModel(nn.Module):
            def __init__(self):
                super().__init__()
                self.fc1 = nn.Linear(20, 64)  # 20 input features
                self.fc2 = nn.Linear(64, 32)
                self.fc3 = nn.Linear(32, 16)
                self.output = nn.Linear(16, 4)  # 4 output predictions
                self.dropout = nn.Dropout(0.2)
                self.relu = nn.ReLU()
            
            def forward(self, x):
                x = self.relu(self.fc1(x))
                x = self.dropout(x)
                x = self.relu(self.fc2(x))
                x = self.dropout(x)
                x = self.relu(self.fc3(x))
                x = torch.sigmoid(self.output(x))
                return x
        
        return MockROIModel()
    
    async def predict_roi(
        self, 
        creator: CreatorProfile, 
        brand: BrandProfile
    ) -> Tuple[float, ROIPrediction]:
        """
        Predict ROI potential for a creator-brand match
        Returns: (roi_score, detailed_prediction)
        """
        # Extract features for prediction
        features = self._extract_features(creator, brand)
        
        # Run prediction (mock implementation)
        predictions = await self._run_prediction(features)
        
        # Create detailed ROI prediction
        roi_prediction = ROIPrediction(
            creator_id=creator.user_id,
            brand_id=brand.user_id,
            predicted_conversion_rate=predictions[0],
            predicted_revenue_impact=predictions[1] * 100000,  # Scale up
            predicted_brand_awareness_lift=predictions[2],
            risk_score=1 - predictions[3],  # Invert success probability
            success_probability=predictions[3],
            time_to_roi_days=int(90 + (1 - predictions[3]) * 180),  # 90-270 days
            model_version="mock_v1.0"
        )
        
        # Calculate overall ROI score
        roi_score = (
            predictions[0] * 0.3 +  # Conversion rate
            min(predictions[1], 0.5) * 0.4 +  # Revenue impact (capped)
            predictions[2] * 0.2 +  # Brand awareness
            predictions[3] * 0.1   # Success probability
        ) * 100
        
        return roi_score, roi_prediction
    
    def _extract_features(self, creator: CreatorProfile, brand: BrandProfile) -> np.ndarray:
        """Extract features for ROI prediction"""
        features = []
        
        # Creator features
        features.extend([
            creator.engagement.follower_count / 1000000,  # Normalized follower count
            creator.engagement.engagement_rate,
            creator.engagement.growth_rate,
            creator.engagement.video_frequency / 10,  # Normalized frequency
            len(creator.content_categories) / len(ModelConstants.CONTENT_CATEGORIES),
            creator.demographics.age_25_34 + creator.demographics.age_35_44,  # Prime demographics
        ])
        
        # Brand features
        features.extend([
            1.0 if brand.funding_stage in ['seed', 'series_a'] else 0.5,  # Early stage boost
            brand.funding_amount / 10000000 if brand.funding_amount else 0.1,  # Normalized funding
            brand.equity_budget_max,
            len(brand.ideal_customer_profile.interests) / 10,  # Normalized interests
        ])
        
        # Interaction features
        features.extend([
            1.0 if brand.industry.value in [cat.value for cat in creator.content_categories] else 0.0,
            len(set(brand.ideal_customer_profile.interests) & set(creator.content_themes)) / 10,
        ])
        
        # Pad to 20 features
        while len(features) < 20:
            features.append(0.0)
        
        return np.array(features[:20], dtype=np.float32)
    
    async def _run_prediction(self, features: np.ndarray) -> np.ndarray:
        """Run ROI prediction model"""
        # Mock implementation - replace with actual model inference
        np.random.seed(int(features.sum() * 1000) % 2**32)  # Deterministic randomness
        
        # Simulate model predictions with some realistic constraints
        conversion_rate = np.random.beta(2, 8)  # Skewed towards lower rates
        revenue_impact = np.random.beta(3, 5)   # Moderate revenue impact
        brand_awareness = np.random.beta(4, 4)  # Balanced brand awareness
        success_prob = np.random.beta(5, 3)     # Slightly optimistic
        
        return np.array([conversion_rate, revenue_impact, brand_awareness, success_prob])


class MatchingEngine:
    """Main matching engine that combines all components"""
    
    def __init__(self, weights: Optional[MatchingWeights] = None):
        self.weights = weights or MatchingWeights()
        self.semantic_analyzer = SemanticAnalyzer()
        self.audience_calculator = AudienceFitCalculator()
        self.roi_predictor = ROIPredictor()
    
    async def calculate_match_score(
        self, 
        creator: CreatorProfile, 
        brand: BrandProfile
    ) -> MatchScore:
        """
        Calculate comprehensive match score between creator and brand
        """
        start_time = datetime.utcnow()
        
        # Calculate audience fit
        audience_score, demo_breakdown = self.audience_calculator.calculate_demographic_fit(
            creator.demographics, 
            brand.ideal_customer_profile.dict()
        )
        
        # Calculate content alignment
        content_score, content_breakdown = await self._calculate_content_alignment(creator, brand)
        
        # Calculate ROI potential
        roi_score, roi_prediction = await self.roi_predictor.predict_roi(creator, brand)
        
        # Calculate overall weighted score
        overall_score = (
            audience_score * 100 * self.weights.audience_fit +
            content_score * 100 * self.weights.content_alignment +
            roi_score * self.weights.roi_potential
        )
        
        # Calculate confidence level
        confidence = self._calculate_confidence(creator, brand)
        
        return MatchScore(
            creator_id=creator.user_id,
            brand_id=brand.user_id,
            overall_score=min(overall_score, 100.0),
            audience_fit_score=audience_score * 100,
            content_alignment_score=content_score * 100,
            roi_potential_score=roi_score,
            demographic_match=demo_breakdown,
            content_match=content_breakdown,
            roi_factors=roi_prediction.dict(),
            confidence_level=confidence,
            calculated_at=start_time
        )
    
    async def _calculate_content_alignment(
        self, 
        creator: CreatorProfile, 
        brand: BrandProfile
    ) -> Tuple[float, Dict[str, float]]:
        """Calculate content alignment score"""
        breakdown = {}
        
        # Category overlap
        creator_categories = set([cat.value for cat in creator.content_categories])
        brand_interests = set(brand.ideal_customer_profile.interests)
        category_overlap = len(creator_categories & brand_interests) / max(len(creator_categories), 1)
        breakdown['category_overlap'] = category_overlap
        
        # Semantic similarity
        creator_text = f"{creator.bio or ''} {' '.join(creator.content_themes)}"
        brand_text = f"{brand.description or ''} {' '.join(brand.ideal_customer_profile.interests)}"
        
        semantic_similarity = 0.0
        if creator_text.strip() and brand_text.strip():
            semantic_similarity = await self.semantic_analyzer.calculate_semantic_similarity(
                creator_text, brand_text
            )
        breakdown['semantic_similarity'] = semantic_similarity
        
        # Industry alignment
        industry_match = 1.0 if brand.industry in creator.preferred_industries else 0.0
        breakdown['industry_alignment'] = industry_match
        
        # Calculate weighted content score
        content_score = (
            category_overlap * 0.4 +
            semantic_similarity * 0.4 +
            industry_match * 0.2
        )
        
        return content_score, breakdown
    
    def _calculate_confidence(self, creator: CreatorProfile, brand: BrandProfile) -> float:
        """Calculate confidence level for the match score"""
        confidence_factors = []
        
        # Data completeness
        creator_completeness = sum([
            bool(creator.bio),
            len(creator.content_themes) > 0,
            creator.engagement.follower_count > 1000,
            len(creator.content_categories) > 0
        ]) / 4
        confidence_factors.append(creator_completeness)
        
        brand_completeness = sum([
            bool(brand.description),
            len(brand.ideal_customer_profile.interests) > 0,
            brand.funding_amount is not None,
            len(brand.brand_values) > 0
        ]) / 4
        confidence_factors.append(brand_completeness)
        
        # Engagement reliability
        if creator.engagement.follower_count > 10000:
            confidence_factors.append(0.8)
        elif creator.engagement.follower_count > 1000:
            confidence_factors.append(0.6)
        else:
            confidence_factors.append(0.3)
        
        return sum(confidence_factors) / len(confidence_factors)
    
    async def batch_calculate_scores(
        self, 
        user_profile: Any, 
        candidates: List[Any],
        is_creator_requesting: bool
    ) -> List[MatchScore]:
        """Calculate match scores in batch for efficiency"""
        tasks = []
        
        for candidate in candidates:
            if is_creator_requesting:
                task = self.calculate_match_score(user_profile, candidate)
            else:
                task = self.calculate_match_score(candidate, user_profile)
            tasks.append(task)
        
        # Run calculations concurrently
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Filter out exceptions and return valid results
        valid_results = []
        for result in results:
            if isinstance(result, MatchScore):
                valid_results.append(result)
            elif isinstance(result, Exception):
                logger.error(f"Error in batch calculation: {result}")
        
        return valid_results