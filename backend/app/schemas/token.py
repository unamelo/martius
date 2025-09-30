"""
Pydantic models for JWT authentication.
"""
from pydantic import BaseModel
from typing import Optional

class Token(BaseModel):
    """Token response model."""
    access_token: str
    refresh_token: str
    token_type: str

class TokenData(BaseModel):
    """Data stored in JWT token."""
    username: Optional[str] = None
