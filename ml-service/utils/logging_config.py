"""
Logging configuration for the ML matching service
"""
import logging
import logging.config
import sys
from pathlib import Path
from datetime import datetime

from config.settings import settings


def setup_logging():
    """
    Configure logging for the application
    """
    # Ensure logs directory exists
    log_dir = Path("logs")
    log_dir.mkdir(exist_ok=True)
    
    # Generate log filename with timestamp
    log_filename = f"ml-service-{datetime.now().strftime('%Y%m%d')}.log"
    log_path = log_dir / log_filename
    
    # Logging configuration
    logging_config = {
        "version": 1,
        "disable_existing_loggers": False,
        "formatters": {
            "detailed": {
                "format": "%(asctime)s - %(name)s - %(levelname)s - %(funcName)s:%(lineno)d - %(message)s",
                "datefmt": "%Y-%m-%d %H:%M:%S"
            },
            "simple": {
                "format": "%(levelname)s - %(message)s"
            },
            "json": {
                "format": '{"timestamp": "%(asctime)s", "level": "%(levelname)s", "logger": "%(name)s", "function": "%(funcName)s", "line": %(lineno)d, "message": "%(message)s"}',
                "datefmt": "%Y-%m-%d %H:%M:%S"
            }
        },
        "handlers": {
            "console": {
                "class": "logging.StreamHandler",
                "level": "INFO",
                "formatter": "simple",
                "stream": sys.stdout
            },
            "file": {
                "class": "logging.handlers.RotatingFileHandler",
                "level": "DEBUG",
                "formatter": "detailed",
                "filename": str(log_path),
                "maxBytes": 10485760,  # 10MB
                "backupCount": 5,
                "encoding": "utf-8"
            },
            "error_file": {
                "class": "logging.handlers.RotatingFileHandler",
                "level": "ERROR",
                "formatter": "detailed",
                "filename": str(log_dir / f"ml-service-errors-{datetime.now().strftime('%Y%m%d')}.log"),
                "maxBytes": 10485760,  # 10MB
                "backupCount": 5,
                "encoding": "utf-8"
            }
        },
        "loggers": {
            # Root logger
            "": {
                "level": settings.LOG_LEVEL,
                "handlers": ["console", "file", "error_file"],
                "propagate": False
            },
            # Application loggers
            "app": {
                "level": "DEBUG",
                "handlers": ["console", "file"],
                "propagate": False
            },
            "models": {
                "level": "DEBUG",
                "handlers": ["console", "file"],
                "propagate": False
            },
            "services": {
                "level": "DEBUG",
                "handlers": ["console", "file"],
                "propagate": False
            },
            # Third-party loggers
            "uvicorn": {
                "level": "INFO",
                "handlers": ["console", "file"],
                "propagate": False
            },
            "uvicorn.access": {
                "level": "INFO",
                "handlers": ["file"],
                "propagate": False
            },
            "fastapi": {
                "level": "INFO",
                "handlers": ["console", "file"],
                "propagate": False
            },
            "httpx": {
                "level": "WARNING",
                "handlers": ["file"],
                "propagate": False
            },
            "redis": {
                "level": "WARNING",
                "handlers": ["file"],
                "propagate": False
            },
            # ML library loggers (usually verbose)
            "transformers": {
                "level": "WARNING",
                "handlers": ["file"],
                "propagate": False
            },
            "torch": {
                "level": "WARNING",
                "handlers": ["file"],
                "propagate": False
            },
            "sklearn": {
                "level": "WARNING",
                "handlers": ["file"],
                "propagate": False
            }
        }
    }
    
    # Apply configuration
    logging.config.dictConfig(logging_config)
    
    # Log startup message
    logger = logging.getLogger(__name__)
    logger.info(f"Logging configured - Level: {settings.LOG_LEVEL}, Log file: {log_path}")


class ContextLogger:
    """
    Logger with context information for requests
    """
    
    def __init__(self, name: str, context: dict = None):
        self.logger = logging.getLogger(name)
        self.context = context or {}
    
    def _format_message(self, message: str) -> str:
        """Add context to log message"""
        if self.context:
            context_str = " | ".join([f"{k}={v}" for k, v in self.context.items()])
            return f"[{context_str}] {message}"
        return message
    
    def debug(self, message: str):
        self.logger.debug(self._format_message(message))
    
    def info(self, message: str):
        self.logger.info(self._format_message(message))
    
    def warning(self, message: str):
        self.logger.warning(self._format_message(message))
    
    def error(self, message: str):
        self.logger.error(self._format_message(message))
    
    def critical(self, message: str):
        self.logger.critical(self._format_message(message))


def get_request_logger(request_id: str, user_id: str = None) -> ContextLogger:
    """
    Get a logger with request context
    """
    context = {"request_id": request_id}
    if user_id:
        context["user_id"] = user_id
    
    return ContextLogger("app.request", context)


def get_matching_logger(creator_id: str, brand_id: str) -> ContextLogger:
    """
    Get a logger for matching operations
    """
    context = {
        "creator_id": creator_id,
        "brand_id": brand_id,
        "operation": "matching"
    }
    
    return ContextLogger("models.matching", context)


# Performance logging utilities
class PerformanceLogger:
    """
    Logger for performance metrics
    """
    
    def __init__(self):
        self.logger = logging.getLogger("performance")
        # Create separate handler for performance logs
        if not self.logger.handlers:
            handler = logging.FileHandler("logs/performance.log")
            formatter = logging.Formatter(
                '{"timestamp": "%(asctime)s", "metric": "%(name)s", "value": %(message)s}',
                datefmt="%Y-%m-%d %H:%M:%S"
            )
            handler.setFormatter(formatter)
            self.logger.addHandler(handler)
            self.logger.setLevel(logging.INFO)
    
    def log_calculation_time(self, operation: str, duration_ms: float, **kwargs):
        """Log calculation performance"""
        metric_data = {
            "operation": operation,
            "duration_ms": duration_ms,
            **kwargs
        }
        self.logger.info(str(metric_data).replace("'", '"'))
    
    def log_cache_performance(self, operation: str, cache_hit: bool, duration_ms: float):
        """Log cache performance"""
        metric_data = {
            "operation": "cache",
            "cache_operation": operation,
            "cache_hit": cache_hit,
            "duration_ms": duration_ms
        }
        self.logger.info(str(metric_data).replace("'", '"'))
    
    def log_model_performance(self, model_name: str, operation: str, duration_ms: float, **kwargs):
        """Log ML model performance"""
        metric_data = {
            "operation": "ml_model",
            "model_name": model_name,
            "model_operation": operation,
            "duration_ms": duration_ms,
            **kwargs
        }
        self.logger.info(str(metric_data).replace("'", '"'))


# Global performance logger instance
performance_logger = PerformanceLogger()