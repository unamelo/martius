from pydantic import BaseModel, UUID4
from typing import List, Optional
from datetime import datetime

# Base schema with common fields
class UserProfileBase(BaseModel):
    professional_background: Optional[str] = None
    current_job_role: Optional[str] = None
    years_experience: Optional[str] = None
    skills: Optional[List[str]] = None
    certifications: Optional[List[str]] = None
    education: Optional[str] = None
    location: Optional[str] = None
    demographic_factors: Optional[str] = None
    career_goals: Optional[str] = None

# Schema for creating profiles
class UserProfileCreate(UserProfileBase):
    # All fields are optional to allow partial creation
    pass

# Schema for updating profiles
class UserProfileUpdate(UserProfileBase):
    # All fields are optional to allow partial updates
    pass

# Schema for database representation
class UserProfileInDB(UserProfileBase):
    id: UUID4
    user_id: UUID4
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Schema for API responses
class UserProfileResponse(UserProfileBase):
    id: UUID4
    user_id: UUID4
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True