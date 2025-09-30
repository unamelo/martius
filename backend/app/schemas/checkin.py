"""
Schemas for career check-ins and growth plans
"""
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, date

class CheckinRequest(BaseModel):
    """Request model for creating a career check-in"""
    current_situation: str
    specific_goal: str
    advice_request: str

class SaveAdviceRequest(BaseModel):
    """Request model for saving advice to growth plans"""
    adviceId: str

class AdviceResponse(BaseModel):
    """Response model for AI-generated advice"""
    id: str
    checkin_id: str
    ai_prompt: str
    advice: str
    created_at: str
    action_items: Optional[List[str]] = None

class DraftResponse(BaseModel):
    """Response model for draft (unsaved) advice"""
    id: str
    checkin_id: str
    current_situation: str
    specific_goal: str
    advice_request: str
    ai_prompt: Optional[str] = None
    advice: str
    created_at: str

class ActionItemSchema(BaseModel):
    """Schema for action items in growth plans"""
    advice_id: str
    description: str
    status: Optional[str] = "not_started"
    due_date: Optional[date] = None
    
    class Config:
        json_schema_extra = {
            "example": {
                "advice_id": "uuid-string",
                "description": "Complete a Node.js course",
                "status": "in_progress",
                "due_date": "2025-05-15"
            }
        }

class ActionItemResponse(BaseModel):
    """Response model for action items"""
    id: str
    advice_id: str
    description: str
    status: str
    due_date: Optional[date] = None
    completed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

class GrowthPlanResponse(BaseModel):
    """Response model for growth plans"""
    id: str
    checkin_id: str
    current_situation: str
    specific_goal: str
    advice_request: str
    ai_prompt: str
    advice: str
    created_at: str
    action_items: Optional[List[dict]] = None

