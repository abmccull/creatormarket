"""
FastAPI main application for ML matching service
"""
from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging
import time
from typing import List, Dict, Any
from datetime import datetime

from config.settings import settings
from models.schemas import (
    MatchRequest, BatchMatchRequest, MatchScore, BatchMatchResult,
    CreatorProfile, BrandProfile, HealthCheck, ErrorResponse
)
from services.matching_service import MatchingService
from services.cache_service import CacheService
from utils.logging_config import setup_logging
from utils.auth import verify_api_key

# Setup logging
setup_logging()
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Creator-Brand ML Matching Service",
    description="AI-powered matching engine for creator-brand partnerships",
    version=settings.VERSION,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global services
matching_service = None
cache_service = None


@app.on_event("startup")
async def startup_event():
    """Initialize services on startup"""
    global matching_service, cache_service
    
    logger.info("Starting ML matching service...")
    
    try:
        # Initialize cache service
        cache_service = CacheService()
        await cache_service.initialize()
        
        # Initialize matching service
        matching_service = MatchingService(cache_service)
        await matching_service.initialize()
        
        logger.info("ML matching service started successfully")
        
    except Exception as e:
        logger.error(f"Failed to start ML matching service: {e}")
        raise


@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown"""
    logger.info("Shutting down ML matching service...")
    
    if cache_service:
        await cache_service.close()
    
    logger.info("ML matching service shutdown complete")


@app.middleware("http")
async def add_process_time_header(request, call_next):
    """Add processing time to response headers"""
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Process-Time"] = str(process_time)
    return response


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler"""
    logger.error(f"Unhandled exception in {request.url.path}: {exc}")
    return JSONResponse(
        status_code=500,
        content=ErrorResponse(
            error="Internal server error",
            detail=str(exc) if settings.DEBUG else "An unexpected error occurred"
        ).dict()
    )


# Health check endpoint
@app.get("/health", response_model=HealthCheck)
async def health_check():
    """Health check endpoint"""
    dependencies = {}
    
    # Check cache service
    try:
        await cache_service.ping()
        dependencies["cache"] = "healthy"
    except Exception as e:
        dependencies["cache"] = f"unhealthy: {e}"
    
    # Check matching service
    try:
        if matching_service and matching_service.is_ready():
            dependencies["matching_engine"] = "healthy"
        else:
            dependencies["matching_engine"] = "initializing"
    except Exception as e:
        dependencies["matching_engine"] = f"unhealthy: {e}"
    
    return HealthCheck(
        status="healthy",
        version=settings.VERSION,
        dependencies=dependencies
    )


# Matching endpoints
@app.post(f"{settings.API_V1_PREFIX}/match/score", response_model=MatchScore)
async def calculate_match_score(
    request: MatchRequest,
    api_key: str = Depends(verify_api_key)
):
    """Calculate match score between a creator and brand"""
    try:
        start_time = time.time()
        
        match_score = await matching_service.calculate_match_score(
            request.creator_id,
            request.brand_id
        )
        
        processing_time = (time.time() - start_time) * 1000
        logger.info(
            f"Match score calculated for creator {request.creator_id} "
            f"and brand {request.brand_id} in {processing_time:.2f}ms"
        )
        
        return match_score
        
    except ValueError as e:
        logger.warning(f"Invalid request for match score: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error calculating match score: {e}")
        raise HTTPException(status_code=500, detail="Failed to calculate match score")


@app.post(f"{settings.API_V1_PREFIX}/match/batch", response_model=BatchMatchResult)
async def batch_match(
    request: BatchMatchRequest,
    background_tasks: BackgroundTasks,
    api_key: str = Depends(verify_api_key)
):
    """Generate batch match recommendations"""
    try:
        start_time = time.time()
        
        result = await matching_service.get_batch_matches(
            user_id=request.user_id,
            user_type=request.user_type,
            limit=request.limit,
            filters=request.filters
        )
        
        processing_time = (time.time() - start_time) * 1000
        logger.info(
            f"Batch matching completed for user {request.user_id} "
            f"({request.user_type}) in {processing_time:.2f}ms"
        )
        
        # Schedule background cache warming
        if not result.cached:
            background_tasks.add_task(
                matching_service.warm_cache_for_user,
                request.user_id,
                request.user_type
            )
        
        return result
        
    except ValueError as e:
        logger.warning(f"Invalid batch match request: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error in batch matching: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate matches")


@app.get(f"{settings.API_V1_PREFIX}/recommendations/{{user_id}}")
async def get_recommendations(
    user_id: str,
    user_type: str,
    limit: int = 20,
    api_key: str = Depends(verify_api_key)
):
    """Get personalized recommendations for a user"""
    try:
        # Validate user_type
        if user_type not in ['creator', 'brand']:
            raise HTTPException(status_code=400, detail="user_type must be 'creator' or 'brand'")
        
        recommendations = await matching_service.get_recommendations(
            user_id=user_id,
            user_type=user_type,
            limit=limit
        )
        
        return {
            "user_id": user_id,
            "recommendations": recommendations,
            "generated_at": datetime.utcnow().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting recommendations for user {user_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to get recommendations")


# Analytics endpoints
@app.get(f"{settings.API_V1_PREFIX}/analytics/match-quality")
async def get_match_quality_metrics(
    api_key: str = Depends(verify_api_key)
):
    """Get match quality analytics"""
    try:
        metrics = await matching_service.get_match_quality_metrics()
        return metrics
        
    except Exception as e:
        logger.error(f"Error getting match quality metrics: {e}")
        raise HTTPException(status_code=500, detail="Failed to get analytics")


@app.get(f"{settings.API_V1_PREFIX}/analytics/model-performance")
async def get_model_performance(
    api_key: str = Depends(verify_api_key)
):
    """Get model performance metrics"""
    try:
        performance = await matching_service.get_model_performance()
        return performance
        
    except Exception as e:
        logger.error(f"Error getting model performance: {e}")
        raise HTTPException(status_code=500, detail="Failed to get model performance")


# Cache management endpoints
@app.post(f"{settings.API_V1_PREFIX}/cache/warm")
async def warm_cache(
    background_tasks: BackgroundTasks,
    user_ids: List[str] = None,
    api_key: str = Depends(verify_api_key)
):
    """Warm cache for specific users or all users"""
    try:
        # Schedule cache warming as background task
        background_tasks.add_task(
            matching_service.warm_cache_batch,
            user_ids or []
        )
        
        return {
            "message": "Cache warming scheduled",
            "user_count": len(user_ids) if user_ids else "all"
        }
        
    except Exception as e:
        logger.error(f"Error scheduling cache warming: {e}")
        raise HTTPException(status_code=500, detail="Failed to warm cache")


@app.delete(f"{settings.API_V1_PREFIX}/cache/clear")
async def clear_cache(
    cache_keys: List[str] = None,
    api_key: str = Depends(verify_api_key)
):
    """Clear specific cache keys or all cache"""
    try:
        if cache_keys:
            cleared = await cache_service.delete_multiple(cache_keys)
        else:
            cleared = await cache_service.clear_all()
        
        return {
            "message": "Cache cleared",
            "keys_cleared": cleared
        }
        
    except Exception as e:
        logger.error(f"Error clearing cache: {e}")
        raise HTTPException(status_code=500, detail="Failed to clear cache")


# Model management endpoints
@app.post(f"{settings.API_V1_PREFIX}/model/retrain")
async def trigger_model_retrain(
    background_tasks: BackgroundTasks,
    model_type: str = "all",
    api_key: str = Depends(verify_api_key)
):
    """Trigger model retraining (placeholder for production models)"""
    try:
        # Schedule retraining as background task
        background_tasks.add_task(
            matching_service.retrain_models,
            model_type
        )
        
        return {
            "message": "Model retraining scheduled",
            "model_type": model_type
        }
        
    except Exception as e:
        logger.error(f"Error scheduling model retraining: {e}")
        raise HTTPException(status_code=500, detail="Failed to schedule retraining")


# Development/testing endpoints (only available in debug mode)
if settings.DEBUG:
    
    @app.post(f"{settings.API_V1_PREFIX}/dev/mock-creator", response_model=Dict[str, Any])
    async def create_mock_creator():
        """Create a mock creator profile for testing"""
        mock_creator = matching_service.create_mock_creator()
        return mock_creator.dict()
    
    @app.post(f"{settings.API_V1_PREFIX}/dev/mock-brand", response_model=Dict[str, Any])
    async def create_mock_brand():
        """Create a mock brand profile for testing"""
        mock_brand = matching_service.create_mock_brand()
        return mock_brand.dict()
    
    @app.get(f"{settings.API_V1_PREFIX}/dev/test-match")
    async def test_match_calculation():
        """Test match calculation with mock data"""
        try:
            creator = matching_service.create_mock_creator()
            brand = matching_service.create_mock_brand()
            
            match_score = await matching_service.matching_engine.calculate_match_score(
                creator, brand
            )
            
            return {
                "creator": creator.dict(),
                "brand": brand.dict(),
                "match_score": match_score.dict()
            }
            
        except Exception as e:
            logger.error(f"Error in test match: {e}")
            raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level=settings.LOG_LEVEL.lower()
    )