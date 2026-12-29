"""
Configuration settings for the ML matching service
"""
import os
from typing import Optional
from pydantic import BaseSettings, Field


class Settings(BaseSettings):
    """Application settings loaded from environment variables"""
    
    # Service Configuration
    SERVICE_NAME: str = "ml-matching-service"
    VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api/v1"
    
    # Server Configuration
    HOST: str = Field(default="0.0.0.0", env="HOST")
    PORT: int = Field(default=8001, env="PORT")
    DEBUG: bool = Field(default=False, env="DEBUG")
    
    # Database Configuration
    DATABASE_URL: Optional[str] = Field(default=None, env="DATABASE_URL")
    
    # Redis Configuration
    REDIS_HOST: str = Field(default="localhost", env="REDIS_HOST")
    REDIS_PORT: int = Field(default=6379, env="REDIS_PORT")
    REDIS_DB: int = Field(default=1, env="REDIS_DB")
    REDIS_URL: Optional[str] = Field(default=None, env="REDIS_URL")
    
    # Cache Configuration
    CACHE_TTL_SECONDS: int = Field(default=3600, env="CACHE_TTL_SECONDS")  # 1 hour
    BATCH_CACHE_TTL_SECONDS: int = Field(default=1800, env="BATCH_CACHE_TTL_SECONDS")  # 30 minutes
    
    # ML Model Configuration
    MODEL_PATH: str = Field(default="./models", env="MODEL_PATH")
    SENTENCE_TRANSFORMER_MODEL: str = Field(
        default="all-MiniLM-L6-v2", 
        env="SENTENCE_TRANSFORMER_MODEL"
    )
    
    # Matching Algorithm Configuration
    AUDIENCE_FIT_WEIGHT: float = Field(default=0.4, env="AUDIENCE_FIT_WEIGHT")
    CONTENT_ALIGNMENT_WEIGHT: float = Field(default=0.3, env="CONTENT_ALIGNMENT_WEIGHT")
    ROI_POTENTIAL_WEIGHT: float = Field(default=0.3, env="ROI_POTENTIAL_WEIGHT")
    
    # Performance Configuration
    BATCH_SIZE: int = Field(default=50, env="BATCH_SIZE")
    MAX_CONCURRENT_REQUESTS: int = Field(default=100, env="MAX_CONCURRENT_REQUESTS")
    
    # External API Configuration
    BACKEND_SERVICE_URL: str = Field(
        default="http://localhost:3000", 
        env="BACKEND_SERVICE_URL"
    )
    API_KEY: Optional[str] = Field(default=None, env="ML_SERVICE_API_KEY")
    CORS_ORIGINS: list[str] = Field(default_factory=lambda: ["http://localhost:3000"])
    
    # Monitoring Configuration
    METRICS_PORT: int = Field(default=8002, env="METRICS_PORT")
    LOG_LEVEL: str = Field(default="INFO", env="LOG_LEVEL")
    
    class Config:
        env_file = ".env"
        case_sensitive = True


# Global settings instance
settings = Settings()


# ML Model Constants
class ModelConstants:
    """Constants for ML model configuration"""
    
    # Content Categories
    CONTENT_CATEGORIES = [
        "tech", "lifestyle", "beauty", "fitness", "gaming", "education",
        "entertainment", "business", "finance", "food", "travel", "fashion",
        "health", "music", "sports", "art", "science", "politics"
    ]
    
    # Industry Categories
    INDUSTRY_CATEGORIES = [
        "saas", "ecommerce", "fintech", "healthtech", "edtech", "gaming",
        "consumer_goods", "b2b_services", "marketplace", "mobile_app",
        "blockchain", "ai_ml", "hardware", "media", "retail", "fitness"
    ]
    
    # Audience Demographics
    DEMOGRAPHIC_FEATURES = [
        "age_18_24", "age_25_34", "age_35_44", "age_45_54", "age_55_plus",
        "gender_male", "gender_female", "gender_other",
        "location_us", "location_eu", "location_asia", "location_other"
    ]
    
    # Engagement Metrics
    ENGAGEMENT_METRICS = [
        "follower_count", "avg_views", "avg_likes", "avg_comments",
        "engagement_rate", "growth_rate", "video_frequency"
    ]
    
    # ROI Factors
    ROI_FACTORS = [
        "brand_stage", "funding_amount", "market_size", "competitive_landscape",
        "creator_conversion_history", "audience_purchasing_power", "content_quality_score"
    ]


# Cache Keys
class CacheKeys:
    """Redis cache key patterns"""
    
    MATCH_SCORE = "match_score:{creator_id}:{brand_id}"
    CREATOR_PROFILE = "creator_profile:{creator_id}"
    BRAND_PROFILE = "brand_profile:{brand_id}"
    BATCH_RECOMMENDATIONS = "batch_recs:{user_id}:{type}"
    SEMANTIC_EMBEDDING = "embedding:{type}:{content_hash}"
    ROI_PREDICTION = "roi_pred:{creator_id}:{brand_id}"