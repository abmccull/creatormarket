"""
Batch processing service for discovery feeds and large-scale matching operations
"""
import asyncio
import time
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Any, AsyncGenerator
import logging
from dataclasses import dataclass, field
from enum import Enum
import json

from models.schemas import CreatorProfile, BrandProfile, MatchScore, BatchMatchResult
from models.matching_engine import MatchingEngine
from services.cache_service import CacheService
from services.backend_client import BackendClient
from config.settings import settings

logger = logging.getLogger(__name__)


class BatchJobStatus(str, Enum):
    """Batch job status enumeration"""
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class BatchJobType(str, Enum):
    """Batch job type enumeration"""
    DISCOVERY_FEED = "discovery_feed"
    FULL_MATCHING = "full_matching"
    CACHE_WARMING = "cache_warming"
    MODEL_TRAINING = "model_training"


@dataclass
class BatchJob:
    """Batch job representation"""
    job_id: str
    job_type: BatchJobType
    status: BatchJobStatus = BatchJobStatus.PENDING
    created_at: datetime = field(default_factory=datetime.utcnow)
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    progress: float = 0.0  # 0.0 to 1.0
    total_items: int = 0
    processed_items: int = 0
    failed_items: int = 0
    metadata: Dict[str, Any] = field(default_factory=dict)
    error_message: Optional[str] = None


@dataclass
class DiscoveryFeedJob:
    """Specialized job for discovery feed generation"""
    user_id: str
    user_type: str
    feed_size: int = 100
    refresh_existing: bool = False
    filters: Optional[Dict[str, Any]] = None


class BatchProcessor:
    """Handles batch processing operations for ML matching"""
    
    def __init__(
        self, 
        matching_engine: MatchingEngine,
        cache_service: CacheService,
        backend_client: BackendClient
    ):
        self.matching_engine = matching_engine
        self.cache_service = cache_service
        self.backend_client = backend_client
        
        # Job management
        self.active_jobs: Dict[str, BatchJob] = {}
        self.job_queue: asyncio.Queue = asyncio.Queue()
        self.worker_tasks: List[asyncio.Task] = []
        self.is_running = False
        
        # Configuration
        self.max_concurrent_jobs = settings.MAX_CONCURRENT_REQUESTS
        self.batch_size = settings.BATCH_SIZE
    
    async def start(self):
        """Start the batch processor"""
        if self.is_running:
            return
        
        self.is_running = True
        
        # Start worker tasks
        for i in range(min(4, self.max_concurrent_jobs)):  # Limit worker count
            task = asyncio.create_task(self._worker(f"worker-{i}"))
            self.worker_tasks.append(task)
        
        logger.info(f"Batch processor started with {len(self.worker_tasks)} workers")
    
    async def stop(self):
        """Stop the batch processor"""
        self.is_running = False
        
        # Cancel all worker tasks
        for task in self.worker_tasks:
            task.cancel()
        
        # Wait for tasks to complete
        await asyncio.gather(*self.worker_tasks, return_exceptions=True)
        
        # Cancel remaining jobs
        for job in self.active_jobs.values():
            if job.status == BatchJobStatus.RUNNING:
                job.status = BatchJobStatus.CANCELLED
        
        logger.info("Batch processor stopped")
    
    async def _worker(self, worker_id: str):
        """Worker task that processes jobs from the queue"""
        logger.info(f"Batch worker {worker_id} started")
        
        try:
            while self.is_running:
                try:
                    # Wait for job with timeout
                    job = await asyncio.wait_for(self.job_queue.get(), timeout=1.0)
                    
                    logger.info(f"Worker {worker_id} processing job {job.job_id}")
                    await self._process_job(job)
                    
                except asyncio.TimeoutError:
                    # No job available, continue waiting
                    continue
                except Exception as e:
                    logger.error(f"Worker {worker_id} error: {e}")
                    
        except asyncio.CancelledError:
            logger.info(f"Batch worker {worker_id} cancelled")
        except Exception as e:
            logger.error(f"Batch worker {worker_id} failed: {e}")
    
    async def _process_job(self, job: BatchJob):
        """Process a batch job"""
        job.status = BatchJobStatus.RUNNING
        job.started_at = datetime.utcnow()
        
        try:
            if job.job_type == BatchJobType.DISCOVERY_FEED:
                await self._process_discovery_feed_job(job)
            elif job.job_type == BatchJobType.FULL_MATCHING:
                await self._process_full_matching_job(job)
            elif job.job_type == BatchJobType.CACHE_WARMING:
                await self._process_cache_warming_job(job)
            elif job.job_type == BatchJobType.MODEL_TRAINING:
                await self._process_model_training_job(job)
            else:
                raise ValueError(f"Unknown job type: {job.job_type}")
            
            job.status = BatchJobStatus.COMPLETED
            job.progress = 1.0
            
        except Exception as e:
            job.status = BatchJobStatus.FAILED
            job.error_message = str(e)
            logger.error(f"Job {job.job_id} failed: {e}")
        
        finally:
            job.completed_at = datetime.utcnow()
            # Remove from active jobs after some time
            asyncio.create_task(self._cleanup_job(job.job_id, delay=300))  # 5 minutes
    
    async def _cleanup_job(self, job_id: str, delay: int = 0):
        """Clean up completed job after delay"""
        if delay > 0:
            await asyncio.sleep(delay)
        
        if job_id in self.active_jobs:
            del self.active_jobs[job_id]
            logger.debug(f"Cleaned up job {job_id}")
    
    # Job submission methods
    async def submit_discovery_feed_job(
        self, 
        user_id: str, 
        user_type: str,
        feed_size: int = 100,
        refresh_existing: bool = False,
        filters: Optional[Dict[str, Any]] = None
    ) -> str:
        """Submit discovery feed generation job"""
        job_id = f"discovery_{user_id}_{int(time.time())}"
        
        job = BatchJob(
            job_id=job_id,
            job_type=BatchJobType.DISCOVERY_FEED,
            total_items=feed_size,
            metadata={
                "user_id": user_id,
                "user_type": user_type,
                "feed_size": feed_size,
                "refresh_existing": refresh_existing,
                "filters": filters or {}
            }
        )
        
        self.active_jobs[job_id] = job
        await self.job_queue.put(job)
        
        logger.info(f"Submitted discovery feed job {job_id} for user {user_id}")
        return job_id
    
    async def submit_full_matching_job(
        self,
        creator_ids: Optional[List[str]] = None,
        brand_ids: Optional[List[str]] = None
    ) -> str:
        """Submit full matching matrix calculation job"""
        job_id = f"full_matching_{int(time.time())}"
        
        # Get all IDs if not specified
        if not creator_ids:
            creator_ids = await self._get_all_creator_ids()
        if not brand_ids:
            brand_ids = await self._get_all_brand_ids()
        
        total_combinations = len(creator_ids) * len(brand_ids)
        
        job = BatchJob(
            job_id=job_id,
            job_type=BatchJobType.FULL_MATCHING,
            total_items=total_combinations,
            metadata={
                "creator_ids": creator_ids,
                "brand_ids": brand_ids
            }
        )
        
        self.active_jobs[job_id] = job
        await self.job_queue.put(job)
        
        logger.info(f"Submitted full matching job {job_id} for {total_combinations} combinations")
        return job_id
    
    async def submit_cache_warming_job(self, user_ids: Optional[List[str]] = None) -> str:
        """Submit cache warming job"""
        job_id = f"cache_warming_{int(time.time())}"
        
        if not user_ids:
            user_ids = await self.backend_client.get_all_user_ids()
        
        job = BatchJob(
            job_id=job_id,
            job_type=BatchJobType.CACHE_WARMING,
            total_items=len(user_ids),
            metadata={"user_ids": user_ids}
        )
        
        self.active_jobs[job_id] = job
        await self.job_queue.put(job)
        
        logger.info(f"Submitted cache warming job {job_id} for {len(user_ids)} users")
        return job_id
    
    # Job processing implementations
    async def _process_discovery_feed_job(self, job: BatchJob):
        """Process discovery feed generation job"""
        metadata = job.metadata
        user_id = metadata["user_id"]
        user_type = metadata["user_type"]
        feed_size = metadata["feed_size"]
        filters = metadata.get("filters", {})
        
        logger.info(f"Processing discovery feed for user {user_id} ({user_type})")
        
        # Generate matches in batches
        matches = []
        batch_size = min(self.batch_size, feed_size // 4 or 1)
        
        for i in range(0, feed_size, batch_size):
            current_batch_size = min(batch_size, feed_size - i)
            
            # Get batch of candidates
            if user_type == "creator":
                candidates = await self._get_brand_candidates_batch(current_batch_size, filters)
                user_profile = await self._get_creator_profile(user_id)
                
                if user_profile and candidates:
                    batch_matches = await self.matching_engine.batch_calculate_scores(
                        user_profile, candidates, is_creator_requesting=True
                    )
                    matches.extend(batch_matches)
            
            elif user_type == "brand":
                candidates = await self._get_creator_candidates_batch(current_batch_size, filters)
                user_profile = await self._get_brand_profile(user_id)
                
                if user_profile and candidates:
                    batch_matches = await self.matching_engine.batch_calculate_scores(
                        user_profile, candidates, is_creator_requesting=False
                    )
                    matches.extend(batch_matches)
            
            # Update progress
            job.processed_items = min(i + current_batch_size, feed_size)
            job.progress = job.processed_items / job.total_items
            
            # Small delay to prevent overwhelming the system
            await asyncio.sleep(0.1)
        
        # Sort and cache results
        matches.sort(key=lambda x: x.overall_score, reverse=True)
        matches = matches[:feed_size]  # Trim to requested size
        
        # Cache the discovery feed
        feed_data = {
            "matches": [match.dict() for match in matches],
            "generated_at": datetime.utcnow().isoformat(),
            "user_id": user_id,
            "user_type": user_type
        }
        
        cache_key = f"discovery_feed:{user_id}:{user_type}"
        await self.cache_service.redis_client.setex(
            cache_key,
            settings.BATCH_CACHE_TTL_SECONDS,
            json.dumps(feed_data)
        )
        
        logger.info(f"Discovery feed cached for user {user_id} with {len(matches)} matches")
    
    async def _process_full_matching_job(self, job: BatchJob):
        """Process full matching matrix calculation"""
        metadata = job.metadata
        creator_ids = metadata["creator_ids"]
        brand_ids = metadata["brand_ids"]
        
        processed = 0
        failed = 0
        
        # Process in batches to manage memory
        for creator_batch in self._batch_items(creator_ids, self.batch_size):
            creator_profiles = []
            for creator_id in creator_batch:
                profile = await self._get_creator_profile(creator_id)
                if profile:
                    creator_profiles.append(profile)
            
            for brand_batch in self._batch_items(brand_ids, self.batch_size):
                brand_profiles = []
                for brand_id in brand_batch:
                    profile = await self._get_brand_profile(brand_id)
                    if profile:
                        brand_profiles.append(profile)
                
                # Calculate all combinations in this batch
                for creator in creator_profiles:
                    try:
                        batch_matches = await self.matching_engine.batch_calculate_scores(
                            creator, brand_profiles, is_creator_requesting=True
                        )
                        
                        # Cache individual match scores
                        for match in batch_matches:
                            await self.cache_service.set_match_score(
                                match.creator_id, match.brand_id, match.dict()
                            )
                        
                        processed += len(brand_profiles)
                        
                    except Exception as e:
                        logger.error(f"Failed to process creator {creator.user_id}: {e}")
                        failed += len(brand_profiles)
                
                # Update progress
                job.processed_items = processed
                job.failed_items = failed
                job.progress = processed / job.total_items if job.total_items > 0 else 0
                
                # Small delay
                await asyncio.sleep(0.05)
        
        logger.info(f"Full matching completed: {processed} processed, {failed} failed")
    
    async def _process_cache_warming_job(self, job: BatchJob):
        """Process cache warming job"""
        user_ids = job.metadata["user_ids"]
        
        processed = 0
        failed = 0
        
        for user_batch in self._batch_items(user_ids, self.batch_size):
            tasks = []
            for user_id in user_batch:
                # Create warming task (simplified - determine user type)
                task = self._warm_user_cache(user_id)
                tasks.append(task)
            
            # Execute batch of warming tasks
            results = await asyncio.gather(*tasks, return_exceptions=True)
            
            for result in results:
                if isinstance(result, Exception):
                    failed += 1
                    logger.error(f"Cache warming failed: {result}")
                else:
                    processed += 1
            
            # Update progress
            job.processed_items = processed
            job.failed_items = failed
            job.progress = processed / job.total_items if job.total_items > 0 else 0
            
            # Small delay
            await asyncio.sleep(0.1)
        
        logger.info(f"Cache warming completed: {processed} processed, {failed} failed")
    
    async def _process_model_training_job(self, job: BatchJob):
        """Process model training job (placeholder)"""
        logger.info("Model training job started (placeholder implementation)")
        
        # In production, this would:
        # 1. Fetch training data from backend
        # 2. Prepare datasets
        # 3. Train/fine-tune models
        # 4. Validate model performance
        # 5. Deploy new models if better
        
        # Simulate training process
        for i in range(10):
            await asyncio.sleep(1)  # Simulate training step
            job.progress = (i + 1) / 10
            job.processed_items = i + 1
        
        logger.info("Model training job completed (simulated)")
    
    # Helper methods
    async def _get_creator_profile(self, creator_id: str) -> Optional[CreatorProfile]:
        """Get creator profile with caching"""
        cached = await self.cache_service.get_creator_profile(creator_id)
        if cached:
            return CreatorProfile(**cached)
        
        # Fetch from backend
        profile_data = await self.backend_client.get_creator_profile(creator_id)
        if profile_data:
            profile = CreatorProfile(**profile_data)
            await self.cache_service.set_creator_profile(creator_id, profile.dict())
            return profile
        
        return None
    
    async def _get_brand_profile(self, brand_id: str) -> Optional[BrandProfile]:
        """Get brand profile with caching"""
        cached = await self.cache_service.get_brand_profile(brand_id)
        if cached:
            return BrandProfile(**cached)
        
        # Fetch from backend
        profile_data = await self.backend_client.get_brand_profile(brand_id)
        if profile_data:
            profile = BrandProfile(**profile_data)
            await self.cache_service.set_brand_profile(brand_id, profile.dict())
            return profile
        
        return None
    
    async def _get_creator_candidates_batch(
        self, 
        batch_size: int, 
        filters: Optional[Dict] = None
    ) -> List[CreatorProfile]:
        """Get batch of creator candidates"""
        # In production, this would use pagination
        all_candidates = await self.backend_client.get_creator_candidates(filters)
        
        # Convert to profile objects
        profiles = []
        for data in all_candidates[:batch_size]:
            try:
                profile = CreatorProfile(**data)
                profiles.append(profile)
            except Exception as e:
                logger.warning(f"Invalid creator candidate: {e}")
        
        return profiles
    
    async def _get_brand_candidates_batch(
        self, 
        batch_size: int, 
        filters: Optional[Dict] = None
    ) -> List[BrandProfile]:
        """Get batch of brand candidates"""
        # In production, this would use pagination
        all_candidates = await self.backend_client.get_brand_candidates(filters)
        
        # Convert to profile objects
        profiles = []
        for data in all_candidates[:batch_size]:
            try:
                profile = BrandProfile(**data)
                profiles.append(profile)
            except Exception as e:
                logger.warning(f"Invalid brand candidate: {e}")
        
        return profiles
    
    async def _get_all_creator_ids(self) -> List[str]:
        """Get all creator IDs"""
        # Simplified - in production would filter by user type
        all_ids = await self.backend_client.get_all_user_ids()
        return all_ids[:1000]  # Limit for safety
    
    async def _get_all_brand_ids(self) -> List[str]:
        """Get all brand IDs"""
        # Simplified - in production would filter by user type
        all_ids = await self.backend_client.get_all_user_ids()
        return all_ids[:1000]  # Limit for safety
    
    async def _warm_user_cache(self, user_id: str):
        """Warm cache for a specific user"""
        # Simplified - in production would determine user type
        user_type = "creator"  # Default assumption
        
        # Generate some matches to warm cache
        if user_type == "creator":
            candidates = await self._get_brand_candidates_batch(20)
            user_profile = await self._get_creator_profile(user_id)
            
            if user_profile and candidates:
                await self.matching_engine.batch_calculate_scores(
                    user_profile, candidates, is_creator_requesting=True
                )
    
    def _batch_items(self, items: List, batch_size: int) -> List[List]:
        """Split items into batches"""
        return [items[i:i + batch_size] for i in range(0, len(items), batch_size)]
    
    # Job status and management
    async def get_job_status(self, job_id: str) -> Optional[BatchJob]:
        """Get job status"""
        return self.active_jobs.get(job_id)
    
    async def list_jobs(self, status: Optional[BatchJobStatus] = None) -> List[BatchJob]:
        """List jobs with optional status filter"""
        jobs = list(self.active_jobs.values())
        if status:
            jobs = [job for job in jobs if job.status == status]
        return jobs
    
    async def cancel_job(self, job_id: str) -> bool:
        """Cancel a job"""
        job = self.active_jobs.get(job_id)
        if job and job.status in [BatchJobStatus.PENDING, BatchJobStatus.RUNNING]:
            job.status = BatchJobStatus.CANCELLED
            job.completed_at = datetime.utcnow()
            return True
        return False
    
    async def get_queue_size(self) -> int:
        """Get current queue size"""
        return self.job_queue.qsize()
    
    async def get_active_job_count(self) -> int:
        """Get number of active jobs"""
        return sum(1 for job in self.active_jobs.values() 
                  if job.status == BatchJobStatus.RUNNING)