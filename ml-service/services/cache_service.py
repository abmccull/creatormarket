"""
Redis-based caching service for ML predictions and data
"""
import asyncio
import json
import hashlib
from typing import Any, Dict, List, Optional, Union
from datetime import datetime, timedelta
import redis.asyncio as redis
import logging

from config.settings import settings, CacheKeys

logger = logging.getLogger(__name__)


class CacheService:
    """Redis-based caching service for ML matching results"""
    
    def __init__(self):
        self.redis_client: Optional[redis.Redis] = None
        self.connection_pool: Optional[redis.ConnectionPool] = None
        self._is_connected = False
    
    async def initialize(self):
        """Initialize Redis connection"""
        try:
            # Create connection pool
            if settings.REDIS_URL:
                self.connection_pool = redis.ConnectionPool.from_url(
                    settings.REDIS_URL,
                    decode_responses=True,
                    max_connections=20
                )
            else:
                self.connection_pool = redis.ConnectionPool(
                    host=settings.REDIS_HOST,
                    port=settings.REDIS_PORT,
                    db=settings.REDIS_DB,
                    decode_responses=True,
                    max_connections=20
                )
            
            # Create Redis client
            self.redis_client = redis.Redis(connection_pool=self.connection_pool)
            
            # Test connection
            await self.ping()
            self._is_connected = True
            
            logger.info("Redis cache service initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize Redis cache service: {e}")
            raise
    
    async def close(self):
        """Close Redis connection"""
        if self.redis_client:
            await self.redis_client.close()
        if self.connection_pool:
            await self.connection_pool.disconnect()
        
        self._is_connected = False
        logger.info("Redis cache service closed")
    
    async def ping(self) -> bool:
        """Test Redis connection"""
        if not self.redis_client:
            return False
        
        try:
            await self.redis_client.ping()
            return True
        except Exception as e:
            logger.error(f"Redis ping failed: {e}")
            return False
    
    def _serialize_value(self, value: Any) -> str:
        """Serialize value for Redis storage"""
        if isinstance(value, (dict, list)):
            return json.dumps(value, default=str)
        elif isinstance(value, datetime):
            return value.isoformat()
        else:
            return str(value)
    
    def _deserialize_value(self, value: str, value_type: type = dict) -> Any:
        """Deserialize value from Redis"""
        if not value:
            return None
        
        try:
            if value_type == dict or value_type == list:
                return json.loads(value)
            elif value_type == datetime:
                return datetime.fromisoformat(value)
            elif value_type == int:
                return int(value)
            elif value_type == float:
                return float(value)
            else:
                return value
        except (json.JSONDecodeError, ValueError) as e:
            logger.warning(f"Failed to deserialize value: {e}")
            return None
    
    def _generate_content_hash(self, content: str) -> str:
        """Generate hash for content-based caching"""
        return hashlib.md5(content.encode()).hexdigest()
    
    # Match Score Caching
    async def get_match_score(self, creator_id: str, brand_id: str) -> Optional[Dict]:
        """Get cached match score"""
        if not self._is_connected:
            return None
        
        try:
            key = CacheKeys.MATCH_SCORE.format(creator_id=creator_id, brand_id=brand_id)
            cached_score = await self.redis_client.get(key)
            
            if cached_score:
                logger.debug(f"Cache hit for match score: {key}")
                return self._deserialize_value(cached_score, dict)
            
            return None
            
        except Exception as e:
            logger.error(f"Error getting cached match score: {e}")
            return None
    
    async def set_match_score(
        self, 
        creator_id: str, 
        brand_id: str, 
        match_score: Dict,
        ttl_seconds: Optional[int] = None
    ):
        """Cache match score"""
        if not self._is_connected:
            return
        
        try:
            key = CacheKeys.MATCH_SCORE.format(creator_id=creator_id, brand_id=brand_id)
            value = self._serialize_value(match_score)
            ttl = ttl_seconds or settings.CACHE_TTL_SECONDS
            
            await self.redis_client.setex(key, ttl, value)
            logger.debug(f"Cached match score: {key}")
            
        except Exception as e:
            logger.error(f"Error caching match score: {e}")
    
    # Profile Caching
    async def get_creator_profile(self, creator_id: str) -> Optional[Dict]:
        """Get cached creator profile"""
        if not self._is_connected:
            return None
        
        try:
            key = CacheKeys.CREATOR_PROFILE.format(creator_id=creator_id)
            cached_profile = await self.redis_client.get(key)
            
            if cached_profile:
                logger.debug(f"Cache hit for creator profile: {key}")
                return self._deserialize_value(cached_profile, dict)
            
            return None
            
        except Exception as e:
            logger.error(f"Error getting cached creator profile: {e}")
            return None
    
    async def set_creator_profile(
        self, 
        creator_id: str, 
        profile: Dict,
        ttl_seconds: Optional[int] = None
    ):
        """Cache creator profile"""
        if not self._is_connected:
            return
        
        try:
            key = CacheKeys.CREATOR_PROFILE.format(creator_id=creator_id)
            value = self._serialize_value(profile)
            ttl = ttl_seconds or settings.CACHE_TTL_SECONDS
            
            await self.redis_client.setex(key, ttl, value)
            logger.debug(f"Cached creator profile: {key}")
            
        except Exception as e:
            logger.error(f"Error caching creator profile: {e}")
    
    async def get_brand_profile(self, brand_id: str) -> Optional[Dict]:
        """Get cached brand profile"""
        if not self._is_connected:
            return None
        
        try:
            key = CacheKeys.BRAND_PROFILE.format(brand_id=brand_id)
            cached_profile = await self.redis_client.get(key)
            
            if cached_profile:
                logger.debug(f"Cache hit for brand profile: {key}")
                return self._deserialize_value(cached_profile, dict)
            
            return None
            
        except Exception as e:
            logger.error(f"Error getting cached brand profile: {e}")
            return None
    
    async def set_brand_profile(
        self, 
        brand_id: str, 
        profile: Dict,
        ttl_seconds: Optional[int] = None
    ):
        """Cache brand profile"""
        if not self._is_connected:
            return
        
        try:
            key = CacheKeys.BRAND_PROFILE.format(brand_id=brand_id)
            value = self._serialize_value(profile)
            ttl = ttl_seconds or settings.CACHE_TTL_SECONDS
            
            await self.redis_client.setex(key, ttl, value)
            logger.debug(f"Cached brand profile: {key}")
            
        except Exception as e:
            logger.error(f"Error caching brand profile: {e}")
    
    # Batch Recommendations Caching
    async def get_batch_recommendations(self, user_id: str, user_type: str) -> Optional[Dict]:
        """Get cached batch recommendations"""
        if not self._is_connected:
            return None
        
        try:
            key = CacheKeys.BATCH_RECOMMENDATIONS.format(user_id=user_id, type=user_type)
            cached_recs = await self.redis_client.get(key)
            
            if cached_recs:
                logger.debug(f"Cache hit for batch recommendations: {key}")
                return self._deserialize_value(cached_recs, dict)
            
            return None
            
        except Exception as e:
            logger.error(f"Error getting cached batch recommendations: {e}")
            return None
    
    async def set_batch_recommendations(
        self, 
        user_id: str, 
        user_type: str, 
        recommendations: Dict,
        ttl_seconds: Optional[int] = None
    ):
        """Cache batch recommendations"""
        if not self._is_connected:
            return
        
        try:
            key = CacheKeys.BATCH_RECOMMENDATIONS.format(user_id=user_id, type=user_type)
            value = self._serialize_value(recommendations)
            ttl = ttl_seconds or settings.BATCH_CACHE_TTL_SECONDS
            
            await self.redis_client.setex(key, ttl, value)
            logger.debug(f"Cached batch recommendations: {key}")
            
        except Exception as e:
            logger.error(f"Error caching batch recommendations: {e}")
    
    # Semantic Embeddings Caching
    async def get_semantic_embedding(self, content: str, embedding_type: str) -> Optional[List[float]]:
        """Get cached semantic embedding"""
        if not self._is_connected:
            return None
        
        try:
            content_hash = self._generate_content_hash(content)
            key = CacheKeys.SEMANTIC_EMBEDDING.format(type=embedding_type, content_hash=content_hash)
            cached_embedding = await self.redis_client.get(key)
            
            if cached_embedding:
                logger.debug(f"Cache hit for semantic embedding: {key}")
                return self._deserialize_value(cached_embedding, list)
            
            return None
            
        except Exception as e:
            logger.error(f"Error getting cached semantic embedding: {e}")
            return None
    
    async def set_semantic_embedding(
        self, 
        content: str, 
        embedding_type: str, 
        embedding: List[float],
        ttl_seconds: Optional[int] = None
    ):
        """Cache semantic embedding"""
        if not self._is_connected:
            return
        
        try:
            content_hash = self._generate_content_hash(content)
            key = CacheKeys.SEMANTIC_EMBEDDING.format(type=embedding_type, content_hash=content_hash)
            value = self._serialize_value(embedding)
            ttl = ttl_seconds or settings.CACHE_TTL_SECONDS * 2  # Embeddings are more expensive
            
            await self.redis_client.setex(key, ttl, value)
            logger.debug(f"Cached semantic embedding: {key}")
            
        except Exception as e:
            logger.error(f"Error caching semantic embedding: {e}")
    
    # ROI Predictions Caching
    async def get_roi_prediction(self, creator_id: str, brand_id: str) -> Optional[Dict]:
        """Get cached ROI prediction"""
        if not self._is_connected:
            return None
        
        try:
            key = CacheKeys.ROI_PREDICTION.format(creator_id=creator_id, brand_id=brand_id)
            cached_prediction = await self.redis_client.get(key)
            
            if cached_prediction:
                logger.debug(f"Cache hit for ROI prediction: {key}")
                return self._deserialize_value(cached_prediction, dict)
            
            return None
            
        except Exception as e:
            logger.error(f"Error getting cached ROI prediction: {e}")
            return None
    
    async def set_roi_prediction(
        self, 
        creator_id: str, 
        brand_id: str, 
        prediction: Dict,
        ttl_seconds: Optional[int] = None
    ):
        """Cache ROI prediction"""
        if not self._is_connected:
            return
        
        try:
            key = CacheKeys.ROI_PREDICTION.format(creator_id=creator_id, brand_id=brand_id)
            value = self._serialize_value(prediction)
            ttl = ttl_seconds or settings.CACHE_TTL_SECONDS
            
            await self.redis_client.setex(key, ttl, value)
            logger.debug(f"Cached ROI prediction: {key}")
            
        except Exception as e:
            logger.error(f"Error caching ROI prediction: {e}")
    
    # Cache Management
    async def delete_key(self, key: str) -> bool:
        """Delete a specific cache key"""
        if not self._is_connected:
            return False
        
        try:
            result = await self.redis_client.delete(key)
            logger.debug(f"Deleted cache key: {key}")
            return bool(result)
            
        except Exception as e:
            logger.error(f"Error deleting cache key: {e}")
            return False
    
    async def delete_multiple(self, keys: List[str]) -> int:
        """Delete multiple cache keys"""
        if not self._is_connected or not keys:
            return 0
        
        try:
            result = await self.redis_client.delete(*keys)
            logger.debug(f"Deleted {result} cache keys")
            return result
            
        except Exception as e:
            logger.error(f"Error deleting multiple cache keys: {e}")
            return 0
    
    async def clear_user_cache(self, user_id: str):
        """Clear all cached data for a specific user"""
        if not self._is_connected:
            return
        
        try:
            # Find all keys related to the user
            patterns = [
                f"*{user_id}*",
            ]
            
            keys_to_delete = []
            for pattern in patterns:
                keys = await self.redis_client.keys(pattern)
                keys_to_delete.extend(keys)
            
            if keys_to_delete:
                await self.redis_client.delete(*keys_to_delete)
                logger.info(f"Cleared {len(keys_to_delete)} cache keys for user {user_id}")
            
        except Exception as e:
            logger.error(f"Error clearing user cache: {e}")
    
    async def clear_all(self) -> int:
        """Clear all cache (use with caution)"""
        if not self._is_connected:
            return 0
        
        try:
            keys = await self.redis_client.keys("*")
            if keys:
                result = await self.redis_client.delete(*keys)
                logger.warning(f"Cleared all cache: {result} keys deleted")
                return result
            return 0
            
        except Exception as e:
            logger.error(f"Error clearing all cache: {e}")
            return 0
    
    async def get_cache_stats(self) -> Dict[str, Any]:
        """Get cache statistics"""
        if not self._is_connected:
            return {"status": "disconnected"}
        
        try:
            info = await self.redis_client.info()
            
            # Get key counts by pattern
            key_counts = {}
            patterns = ["match_score:*", "creator_profile:*", "brand_profile:*", "batch_recs:*"]
            
            for pattern in patterns:
                keys = await self.redis_client.keys(pattern)
                key_type = pattern.split(":")[0]
                key_counts[key_type] = len(keys)
            
            return {
                "status": "connected",
                "redis_version": info.get("redis_version"),
                "used_memory_human": info.get("used_memory_human"),
                "connected_clients": info.get("connected_clients"),
                "total_keys": sum(key_counts.values()),
                "key_counts": key_counts,
                "cache_hit_rate": "N/A"  # Would need to implement tracking
            }
            
        except Exception as e:
            logger.error(f"Error getting cache stats: {e}")
            return {"status": "error", "error": str(e)}
    
    # Utility methods
    async def exists(self, key: str) -> bool:
        """Check if a key exists in cache"""
        if not self._is_connected:
            return False
        
        try:
            return bool(await self.redis_client.exists(key))
        except Exception as e:
            logger.error(f"Error checking key existence: {e}")
            return False
    
    async def set_expiration(self, key: str, ttl_seconds: int) -> bool:
        """Set expiration for an existing key"""
        if not self._is_connected:
            return False
        
        try:
            return bool(await self.redis_client.expire(key, ttl_seconds))
        except Exception as e:
            logger.error(f"Error setting key expiration: {e}")
            return False
    
    async def get_ttl(self, key: str) -> int:
        """Get time-to-live for a key"""
        if not self._is_connected:
            return -1
        
        try:
            return await self.redis_client.ttl(key)
        except Exception as e:
            logger.error(f"Error getting key TTL: {e}")
            return -1