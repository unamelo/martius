"""
Pydantic models for user data validation.
"""
from pydantic import BaseModel
from typing import Optional

class UserBase(BaseModel):
    """Base user data shared by different schemas."""
    email: str


class UserCreate(UserBase):
    """Data required to create a new user."""
    password: str
    username: str = None  # Make username optional, will use email if not provided

class User(UserBase):
    """Data to return to client."""
    id: Optional[str] = None  
    username: str
    is_active: Optional[bool] = True

    class Config:
        from_attributes = True

class UserInDB(User):
    """Data stored in DB."""
    hashed_password: str

class UserResponse(User):
    """Response model for user data."""
    pass
