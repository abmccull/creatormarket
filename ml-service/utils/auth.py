"""
Authentication utilities for the ML matching service
"""
from fastapi import HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional
import logging

from config.settings import settings

logger = logging.getLogger(__name__)

security = HTTPBearer()


async def verify_api_key(credentials: HTTPAuthorizationCredentials = None) -> str:
    """
    Verify API key authentication
    """
    # Allow unauthenticated access only when DEBUG is on and no API key is configured.
    if settings.DEBUG and not settings.API_KEY and not credentials:
        logger.debug("API key verification bypassed in debug mode because no API key is configured")
        return "debug_key"
    
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="API key required",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Extract the token
    token = credentials.credentials
    
    # Verify against configured API key
    if settings.API_KEY and token != settings.API_KEY:
        logger.warning(f"Invalid API key attempt: {token[:8]}...")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid API key",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # In production, implement more sophisticated validation
    # such as JWT tokens, database lookups, etc.
    
    logger.debug("API key verified successfully")
    return token


def get_optional_api_key(credentials: Optional[HTTPAuthorizationCredentials] = None) -> Optional[str]:
    """
    Get API key without raising exception if missing (for optional auth endpoints)
    """
    if not credentials:
        return None
    
    return credentials.credentials


class APIKeyAuth:
    """
    Reusable API key authentication class
    """
    
    def __init__(self, required: bool = True):
        self.required = required
    
    async def __call__(self, credentials: Optional[HTTPAuthorizationCredentials] = None) -> Optional[str]:
        if self.required:
            return await verify_api_key(credentials)
        else:
            return get_optional_api_key(credentials)