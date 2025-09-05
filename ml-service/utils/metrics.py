"""
Prometheus metrics collection for the ML matching service
"""
import time
from typing import Dict, Any, Optional
from datetime import datetime
from prometheus_client import (
    Counter, Histogram, Gauge, Info, 
    CollectorRegistry, generate_latest, CONTENT_TYPE_LATEST
)
import logging

logger = logging.getLogger(__name__)

# Create custom registry
ml_registry = CollectorRegistry()

# Request metrics
request_count = Counter(
    'ml_service_requests_total',
    'Total number of requests to ML service',
    ['method', 'endpoint', 'status'],
    registry=ml_registry
)

request_duration = Histogram(
    'ml_service_request_duration_seconds',
    'Request duration in seconds',
    ['method', 'endpoint'],
    registry=ml_registry
)

# Matching metrics
match_calculations = Counter(
    'ml_service_match_calculations_total',
    'Total number of match score calculations',
    ['type'],  # individual, batch
    registry=ml_registry
)

match_calculation_duration = Histogram(
    'ml_service_match_calculation_duration_seconds',
    'Match calculation duration in seconds',
    ['type'],
    registry=ml_registry
)

match_scores = Histogram(
    'ml_service_match_scores',
    'Distribution of match scores',
    buckets=[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
    registry=ml_registry
)

# Cache metrics
cache_operations = Counter(
    'ml_service_cache_operations_total',
    'Total cache operations',
    ['operation', 'result'],  # get/set, hit/miss/error
    registry=ml_registry
)

cache_operation_duration = Histogram(
    'ml_service_cache_operation_duration_seconds',
    'Cache operation duration in seconds',
    ['operation'],
    registry=ml_registry
)

# Model metrics
model_inference_duration = Histogram(
    'ml_service_model_inference_duration_seconds',
    'Model inference duration in seconds',
    ['model_name'],
    registry=ml_registry
)

model_errors = Counter(
    'ml_service_model_errors_total',
    'Total model errors',
    ['model_name', 'error_type'],
    registry=ml_registry
)

# Batch processing metrics
batch_jobs = Counter(
    'ml_service_batch_jobs_total',
    'Total batch jobs',
    ['job_type', 'status'],
    registry=ml_registry
)

batch_job_duration = Histogram(
    'ml_service_batch_job_duration_seconds',
    'Batch job duration in seconds',
    ['job_type'],
    registry=ml_registry
)

batch_job_items_processed = Histogram(
    'ml_service_batch_job_items_processed',
    'Items processed in batch jobs',
    ['job_type'],
    buckets=[1, 10, 50, 100, 500, 1000, 5000],
    registry=ml_registry
)

# System metrics
active_connections = Gauge(
    'ml_service_active_connections',
    'Number of active connections',
    registry=ml_registry
)

memory_usage = Gauge(
    'ml_service_memory_usage_bytes',
    'Memory usage in bytes',
    ['type'],  # total, available, used
    registry=ml_registry
)

# Service info
service_info = Info(
    'ml_service_info',
    'ML service information',
    registry=ml_registry
)

# Backend integration metrics
backend_requests = Counter(
    'ml_service_backend_requests_total',
    'Total requests to backend service',
    ['endpoint', 'status'],
    registry=ml_registry
)

backend_request_duration = Histogram(
    'ml_service_backend_request_duration_seconds',
    'Backend request duration in seconds',
    ['endpoint'],
    registry=ml_registry
)


class MetricsCollector:
    """Collects and manages metrics for the ML service"""
    
    def __init__(self):
        self.start_time = datetime.utcnow()
        self._initialize_service_info()
    
    def _initialize_service_info(self):
        """Initialize service information metrics"""
        from config.settings import settings
        
        service_info.info({
            'version': settings.VERSION,
            'service_name': settings.SERVICE_NAME,
            'started_at': self.start_time.isoformat()
        })
    
    # Request tracking
    def track_request(self, method: str, endpoint: str, status_code: int):
        """Track HTTP request"""
        request_count.labels(
            method=method,
            endpoint=endpoint,
            status=str(status_code)
        ).inc()
    
    def track_request_duration(self, method: str, endpoint: str, duration_seconds: float):
        """Track request duration"""
        request_duration.labels(
            method=method,
            endpoint=endpoint
        ).observe(duration_seconds)
    
    # Matching tracking
    def track_match_calculation(self, calculation_type: str, duration_seconds: float):
        """Track match calculation"""
        match_calculations.labels(type=calculation_type).inc()
        match_calculation_duration.labels(type=calculation_type).observe(duration_seconds)
    
    def track_match_score(self, score: float):
        """Track match score distribution"""
        match_scores.observe(score)
    
    # Cache tracking
    def track_cache_operation(
        self, 
        operation: str, 
        result: str, 
        duration_seconds: Optional[float] = None
    ):
        """Track cache operation"""
        cache_operations.labels(
            operation=operation,
            result=result
        ).inc()
        
        if duration_seconds is not None:
            cache_operation_duration.labels(operation=operation).observe(duration_seconds)
    
    # Model tracking
    def track_model_inference(self, model_name: str, duration_seconds: float):
        """Track model inference"""
        model_inference_duration.labels(model_name=model_name).observe(duration_seconds)
    
    def track_model_error(self, model_name: str, error_type: str):
        """Track model error"""
        model_errors.labels(
            model_name=model_name,
            error_type=error_type
        ).inc()
    
    # Batch processing tracking
    def track_batch_job(
        self, 
        job_type: str, 
        status: str,
        duration_seconds: Optional[float] = None,
        items_processed: Optional[int] = None
    ):
        """Track batch job"""
        batch_jobs.labels(job_type=job_type, status=status).inc()
        
        if duration_seconds is not None:
            batch_job_duration.labels(job_type=job_type).observe(duration_seconds)
        
        if items_processed is not None:
            batch_job_items_processed.labels(job_type=job_type).observe(items_processed)
    
    # System tracking
    def update_active_connections(self, count: int):
        """Update active connections count"""
        active_connections.set(count)
    
    def update_memory_usage(self, total_bytes: int, available_bytes: int, used_bytes: int):
        """Update memory usage metrics"""
        memory_usage.labels(type='total').set(total_bytes)
        memory_usage.labels(type='available').set(available_bytes)
        memory_usage.labels(type='used').set(used_bytes)
    
    # Backend integration tracking
    def track_backend_request(
        self, 
        endpoint: str, 
        status_code: int, 
        duration_seconds: float
    ):
        """Track backend request"""
        backend_requests.labels(
            endpoint=endpoint,
            status=str(status_code)
        ).inc()
        
        backend_request_duration.labels(endpoint=endpoint).observe(duration_seconds)
    
    # Utility methods
    def get_metrics(self) -> str:
        """Get Prometheus metrics"""
        return generate_latest(ml_registry)
    
    def get_metrics_content_type(self) -> str:
        """Get metrics content type"""
        return CONTENT_TYPE_LATEST


class MetricsMiddleware:
    """Middleware to automatically track HTTP requests"""
    
    def __init__(self, collector: MetricsCollector):
        self.collector = collector
    
    async def __call__(self, request, call_next):
        """Process request and track metrics"""
        start_time = time.time()
        
        try:
            response = await call_next(request)
            duration = time.time() - start_time
            
            # Track request
            self.collector.track_request(
                method=request.method,
                endpoint=request.url.path,
                status_code=response.status_code
            )
            
            self.collector.track_request_duration(
                method=request.method,
                endpoint=request.url.path,
                duration_seconds=duration
            )
            
            return response
            
        except Exception as e:
            duration = time.time() - start_time
            
            # Track error request
            self.collector.track_request(
                method=request.method,
                endpoint=request.url.path,
                status_code=500
            )
            
            self.collector.track_request_duration(
                method=request.method,
                endpoint=request.url.path,
                duration_seconds=duration
            )
            
            raise


class PerformanceTimer:
    """Context manager for timing operations"""
    
    def __init__(self, collector: MetricsCollector, metric_func, *args):
        self.collector = collector
        self.metric_func = metric_func
        self.args = args
        self.start_time = None
    
    def __enter__(self):
        self.start_time = time.time()
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        if self.start_time is not None:
            duration = time.time() - self.start_time
            self.metric_func(*self.args, duration)


# Global metrics collector instance
metrics_collector = MetricsCollector()

# Convenience functions
def time_match_calculation(calculation_type: str):
    """Context manager for timing match calculations"""
    return PerformanceTimer(
        metrics_collector,
        metrics_collector.track_match_calculation,
        calculation_type
    )

def time_cache_operation(operation: str):
    """Context manager for timing cache operations"""
    def track_with_result(operation, duration):
        metrics_collector.track_cache_operation(operation, "success", duration)
    
    return PerformanceTimer(
        metrics_collector,
        track_with_result,
        operation
    )

def time_model_inference(model_name: str):
    """Context manager for timing model inference"""
    return PerformanceTimer(
        metrics_collector,
        metrics_collector.track_model_inference,
        model_name
    )

def time_backend_request(endpoint: str, status_code: int = 200):
    """Context manager for timing backend requests"""
    def track_backend(endpoint, status_code, duration):
        metrics_collector.track_backend_request(endpoint, status_code, duration)
    
    return PerformanceTimer(
        metrics_collector,
        track_backend,
        endpoint,
        status_code
    )


# System monitoring functions
async def collect_system_metrics():
    """Collect system-level metrics"""
    try:
        import psutil
        
        # Memory usage
        memory = psutil.virtual_memory()
        metrics_collector.update_memory_usage(
            total_bytes=memory.total,
            available_bytes=memory.available,
            used_bytes=memory.used
        )
        
    except ImportError:
        logger.warning("psutil not available, skipping system metrics")
    except Exception as e:
        logger.error(f"Error collecting system metrics: {e}")


async def start_metrics_collection():
    """Start periodic metrics collection"""
    import asyncio
    
    async def metrics_loop():
        while True:
            try:
                await collect_system_metrics()
                await asyncio.sleep(30)  # Collect every 30 seconds
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Error in metrics collection loop: {e}")
                await asyncio.sleep(30)
    
    # Start the metrics collection task
    return asyncio.create_task(metrics_loop())