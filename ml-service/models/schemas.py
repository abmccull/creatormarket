"""
Pydantic schemas for the ML matching service
"""
from typing import List, Dict, Optional, Any
from datetime import datetime
from pydantic import BaseModel, Field, validator
from enum import Enum


class ContentCategory(str, Enum):
    """Content category enumeration"""
    TECH = "tech"
    LIFESTYLE = "lifestyle"
    BEAUTY = "beauty"
    FITNESS = "fitness"
    GAMING = "gaming"
    EDUCATION = "education"
    ENTERTAINMENT = "entertainment"
    BUSINESS = "business"
    FINANCE = "finance"
    FOOD = "food"
    TRAVEL = "travel"
    FASHION = "fashion"
    HEALTH = "health"
    MUSIC = "music"
    SPORTS = "sports"
    ART = "art"
    SCIENCE = "science"
    POLITICS = "politics"


class IndustryCategory(str, Enum):
    """Industry category enumeration"""
    SAAS = "saas"
    ECOMMERCE = "ecommerce"
    FINTECH = "fintech"
    HEALTHTECH = "healthtech"
    EDTECH = "edtech"
    GAMING = "gaming"
    CONSUMER_GOODS = "consumer_goods"
    B2B_SERVICES = "b2b_services"
    MARKETPLACE = "marketplace"
    MOBILE_APP = "mobile_app"
    BLOCKCHAIN = "blockchain"
    AI_ML = "ai_ml"
    HARDWARE = "hardware"
    MEDIA = "media"
    RETAIL = "retail"
    FITNESS = "fitness"


class Platform(str, Enum):
    """Social media platform enumeration"""
    YOUTUBE = "youtube"
    TIKTOK = "tiktok"
    INSTAGRAM = "instagram"
    TWITTER = "twitter"
    PODCAST = "podcast"


class AudienceDemographics(BaseModel):
    """Audience demographic breakdown"""
    age_18_24: float = Field(ge=0, le=1, description="Percentage of audience aged 18-24")
    age_25_34: float = Field(ge=0, le=1, description="Percentage of audience aged 25-34")
    age_35_44: float = Field(ge=0, le=1, description="Percentage of audience aged 35-44")
    age_45_54: float = Field(ge=0, le=1, description="Percentage of audience aged 45-54")
    age_55_plus: float = Field(ge=0, le=1, description="Percentage of audience aged 55+")
    
    gender_male: float = Field(ge=0, le=1, description="Percentage of male audience")
    gender_female: float = Field(ge=0, le=1, description="Percentage of female audience")
    gender_other: float = Field(ge=0, le=1, description="Percentage of other gender audience")
    
    location_us: float = Field(ge=0, le=1, description="Percentage of US-based audience")
    location_eu: float = Field(ge=0, le=1, description="Percentage of EU-based audience")
    location_asia: float = Field(ge=0, le=1, description="Percentage of Asia-based audience")
    location_other: float = Field(ge=0, le=1, description="Percentage of other location audience")
    
    @validator('age_18_24', 'age_25_34', 'age_35_44', 'age_45_54', 'age_55_plus')
    def age_percentages_valid(cls, v, values):
        """Validate that age percentages don't exceed 100%"""
        if sum([v] + [values.get(f'age_{range}', 0) for range in ['18_24', '25_34', '35_44', '45_54', '55_plus']]) > 1:
            raise ValueError('Age percentages cannot exceed 100%')
        return v


class EngagementMetrics(BaseModel):
    """Creator engagement metrics"""
    follower_count: int = Field(ge=0, description="Total follower count")
    avg_views: float = Field(ge=0, description="Average views per content")
    avg_likes: float = Field(ge=0, description="Average likes per content")
    avg_comments: float = Field(ge=0, description="Average comments per content")
    engagement_rate: float = Field(ge=0, le=1, description="Engagement rate percentage")
    growth_rate: float = Field(description="Monthly growth rate (can be negative)")
    video_frequency: float = Field(ge=0, description="Content posts per week")


class CreatorProfile(BaseModel):
    """Creator profile for matching"""
    user_id: str = Field(description="Creator user ID")
    username: str = Field(description="Creator username")
    bio: Optional[str] = Field(default=None, description="Creator bio")
    
    # Platform data
    platforms: Dict[Platform, str] = Field(description="Platform handles")
    
    # Content analysis
    content_categories: List[ContentCategory] = Field(description="Primary content categories")
    content_themes: List[str] = Field(description="Specific content themes/topics")
    content_summary: Optional[str] = Field(default=None, description="AI-generated content summary")
    
    # Audience data
    demographics: AudienceDemographics = Field(description="Audience demographics")
    engagement: EngagementMetrics = Field(description="Engagement metrics")
    
    # Preferences
    equity_range_min: float = Field(ge=0, le=1, description="Minimum equity percentage willing to accept")
    equity_range_max: float = Field(ge=0, le=1, description="Maximum equity percentage desired")
    preferred_industries: List[IndustryCategory] = Field(description="Preferred brand industries")
    
    # Timestamps
    created_at: datetime
    updated_at: datetime


class BrandICP(BaseModel):
    """Brand Ideal Customer Profile"""
    target_age_ranges: List[str] = Field(description="Target age ranges")
    target_genders: List[str] = Field(description="Target genders")
    target_locations: List[str] = Field(description="Target geographic locations")
    interests: List[str] = Field(description="Target customer interests")
    pain_points: List[str] = Field(description="Customer pain points to address")
    buying_behavior: Dict[str, Any] = Field(description="Customer buying behavior patterns")


class BrandProfile(BaseModel):
    """Brand profile for matching"""
    user_id: str = Field(description="Brand user ID")
    company_name: str = Field(description="Company name")
    description: Optional[str] = Field(default=None, description="Company description")
    
    # Industry & business model
    industry: IndustryCategory = Field(description="Primary industry category")
    business_model: str = Field(description="Business model (B2B, B2C, marketplace, etc.)")
    
    # ICP and targeting
    ideal_customer_profile: BrandICP = Field(description="Ideal customer profile")
    target_keywords: List[str] = Field(description="Target keywords/topics")
    brand_values: List[str] = Field(description="Core brand values")
    
    # Funding & equity
    funding_stage: str = Field(description="Current funding stage")
    funding_amount: Optional[float] = Field(default=None, description="Last funding amount")
    equity_budget_min: float = Field(ge=0, le=1, description="Minimum equity willing to offer")
    equity_budget_max: float = Field(ge=0, le=1, description="Maximum equity willing to offer")
    
    # Product info
    product_category: str = Field(description="Product category")
    price_range: Optional[str] = Field(default=None, description="Product price range")
    launch_stage: str = Field(description="Product launch stage")
    
    # Timestamps
    created_at: datetime
    updated_at: datetime


class MatchRequest(BaseModel):
    """Request for generating match scores"""
    creator_id: str = Field(description="Creator user ID")
    brand_id: str = Field(description="Brand user ID")


class BatchMatchRequest(BaseModel):
    """Request for batch matching"""
    user_id: str = Field(description="Requesting user ID")
    user_type: str = Field(description="User type: 'creator' or 'brand'")
    limit: int = Field(default=50, ge=1, le=100, description="Number of matches to return")
    filters: Optional[Dict[str, Any]] = Field(default=None, description="Additional filters")


class MatchScore(BaseModel):
    """Match score result"""
    creator_id: str = Field(description="Creator user ID")
    brand_id: str = Field(description="Brand user ID")
    
    # Overall score
    overall_score: float = Field(ge=0, le=100, description="Overall match score (0-100)")
    
    # Component scores
    audience_fit_score: float = Field(ge=0, le=100, description="Audience demographic fit score")
    content_alignment_score: float = Field(ge=0, le=100, description="Content-brand alignment score")
    roi_potential_score: float = Field(ge=0, le=100, description="Predicted ROI potential score")
    
    # Detailed breakdown
    demographic_match: Dict[str, float] = Field(description="Demographic matching breakdown")
    content_match: Dict[str, float] = Field(description="Content matching breakdown")
    roi_factors: Dict[str, float] = Field(description="ROI contributing factors")
    
    # Metadata
    confidence_level: float = Field(ge=0, le=1, description="Prediction confidence")
    calculated_at: datetime = Field(default_factory=datetime.utcnow)


class BatchMatchResult(BaseModel):
    """Batch matching result"""
    user_id: str = Field(description="Requesting user ID")
    matches: List[MatchScore] = Field(description="List of match scores")
    total_candidates: int = Field(description="Total candidates evaluated")
    computation_time_ms: int = Field(description="Computation time in milliseconds")
    cached: bool = Field(description="Whether results were cached")


class ROIPrediction(BaseModel):
    """ROI prediction for a creator-brand partnership"""
    creator_id: str
    brand_id: str
    
    # Predictions
    predicted_conversion_rate: float = Field(ge=0, le=1, description="Predicted conversion rate")
    predicted_revenue_impact: float = Field(ge=0, description="Predicted revenue impact")
    predicted_brand_awareness_lift: float = Field(ge=0, description="Predicted brand awareness lift")
    
    # Risk factors
    risk_score: float = Field(ge=0, le=1, description="Risk score (0=low risk, 1=high risk)")
    success_probability: float = Field(ge=0, le=1, description="Probability of successful partnership")
    
    # Timeline predictions
    time_to_roi_days: Optional[int] = Field(default=None, description="Predicted days to positive ROI")
    
    # Metadata
    model_version: str = Field(description="Prediction model version")
    calculated_at: datetime = Field(default_factory=datetime.utcnow)


class HealthCheck(BaseModel):
    """Health check response"""
    status: str = Field(description="Service status")
    version: str = Field(description="Service version")
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    dependencies: Dict[str, str] = Field(description="Dependency status")


class ErrorResponse(BaseModel):
    """Error response model"""
    error: str = Field(description="Error message")
    detail: Optional[str] = Field(default=None, description="Error details")
    timestamp: datetime = Field(default_factory=datetime.utcnow)