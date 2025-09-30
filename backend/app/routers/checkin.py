"""
Checkin router for handling career check-ins, advice generation, and growth plan management.
"""
from datetime import datetime, date
from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from pydantic import BaseModel, Field
from ..schemas.checkin import CheckinRequest, AdviceResponse, SaveAdviceRequest, DraftResponse, ActionItemSchema, GrowthPlanResponse
from ..utils.security import get_current_user
from ..database import get_supabase_client
from datetime import datetime

import os
from openai import OpenAI

import re
from typing import List

router = APIRouter(
    prefix="/career",
    tags=["career"],
    responses={404: {"description": "Not found"}},
)


@router.post("/checkin", response_model=AdviceResponse)
async def create_career_checkin(
    request: CheckinRequest,
    user = Depends(get_current_user),
    supabase = Depends(get_supabase_client)
):
    """
    Create a new career check-in, generate AI advice, and return the advice
    """
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # 1. Save check-in to database
        checkin_response = supabase.table("career_checkins").insert({
            "user_id": user.id,
            "current_situation": request.current_situation,
            "specific_goal": request.specific_goal,
            "advice_request": request.advice_request
        }).execute()
        
        # Access data directly
        if not checkin_response.data:
            raise HTTPException(status_code=500, detail="Failed to create check-in record")
        
        checkin_id = checkin_response.data[0]["id"]
        # Log the check-in ID for debugging
        print(f"Check-in ID: {checkin_id}") 
        
        # 2. Fetch user profile for context
        profile_response = supabase.table("user_profile").select("*").eq("user_id", user.id).execute()
        profile = profile_response.data[0] if profile_response.data else {}

        print(f"Profile data: {profile}")
        
        # 3. Generate AI prompt
        prompt = generate_ai_prompt(request, profile)

        print(f"Generated prompt: {prompt}")
        
        # 4. Call AI service
        ai_response = await call_ai_service(prompt)

        print(f"AI response: {ai_response}")
        
        # 5. Save AI response to database
        advice_response = supabase.table("ai_advice").insert({
            "checkin_id": checkin_id,
            "ai_prompt": prompt,
            "advice": ai_response,
            "saved": False  # Initialize as not saved to growth plans
        }).execute()

        
        if not advice_response.data:
            raise HTTPException(status_code=500, detail="Failed to save advice")
        
        advice_id = advice_response.data[0]["id"]

        return {
            "id": advice_id,
            "checkin_id": checkin_id,
            "ai_prompt": prompt,
            "advice": ai_response,
            "created_at": datetime.now().isoformat()
        }
        
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating advice: {str(e)}")

@router.post("/save-advice")
async def save_advice_to_growth_plans(
    request: SaveAdviceRequest,
    user = Depends(get_current_user),
    supabase = Depends(get_supabase_client)
):
    """
    Mark an advice as saved or add it to growth plans collection
    """
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Get the advice
        advice_response = supabase.table("ai_advice").select("*").eq("id", request.adviceId).execute()
        
        if not advice_response.data:
            raise HTTPException(status_code=404, detail="Advice not found")
        
        advice = advice_response.data[0]
        
        # Check if advice belongs to user's check-in
        checkin_id = advice["checkin_id"]
        
        checkin_response = supabase.table("career_checkins").select("user_id").eq("id", checkin_id).execute()
        
        if not checkin_response.data:
            raise HTTPException(status_code=404, detail="Associated check-in not found")
        
        if checkin_response.data[0]["user_id"] != user.id:
            raise HTTPException(status_code=403, detail="Not authorized to access this advice")
        
        # Mark the advice as saved in the ai_advice table
        supabase.table("ai_advice").update({"saved": True}).eq("id", request.adviceId).execute()
        return {"status": "success", "message": "Advice saved to growth plans"}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error saving advice: {str(e)}")

@router.post("/action-items")
async def create_action_item(
    item: ActionItemSchema,
    user = Depends(get_current_user),
    supabase = Depends(get_supabase_client)
):
    """
    Create a new action item for a growth plan
    """
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Verify that the advice belongs to the user
        advice_response = supabase.table("ai_advice").select("checkin_id").eq("id", item.advice_id).execute()
        
        if not advice_response.data:
            raise HTTPException(status_code=404, detail="Advice not found")
        
        checkin_id = advice_response.data[0]["checkin_id"]
        
        checkin_response = supabase.table("career_checkins").select("user_id").eq("id", checkin_id).execute()
        
        if not checkin_response.data or checkin_response.data[0]["user_id"] != user.id:
            raise HTTPException(status_code=403, detail="Not authorized to add items to this advice")
        
        # Create the action item
        action_item = {
            "advice_id": item.advice_id,
            "description": item.description,
            "status": item.status or "not_started",
            "due_date": item.due_date
        }
        
        response = supabase.table("action_items").insert(action_item).execute()
        
        if not response.data:
            raise HTTPException(status_code=500, detail="Failed to create action item")
        
        return response.data[0]
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating action item: {str(e)}")

@router.put("/action-items/{item_id}")
async def update_action_item(
    item_id: str,
    item: ActionItemSchema,
    user = Depends(get_current_user),
    supabase = Depends(get_supabase_client)
):
    """
    Update an action item
    """
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
        
    try:
        # Verify that the action item belongs to the user
        action_item_response = supabase.table("action_items").select("*, ai_advice(checkin_id)").eq("id", item_id).execute()
        
        if not action_item_response.data:
            raise HTTPException(status_code=404, detail="Action item not found")
        
        action_item = action_item_response.data[0]
        checkin_id = action_item["ai_advice"]["checkin_id"]
        
        checkin_response = supabase.table("career_checkins").select("user_id").eq("id", checkin_id).execute()
        
        if not checkin_response.data or checkin_response.data[0]["user_id"] != user.id:
            raise HTTPException(status_code=403, detail="Not authorized to update this item")
        

        print(f"Action item: {action_item}")
        print(f"Item: {item}")
        # Prepare the update data
        update_data = {
            "description": item.description,
            "status": item.status,
            "updated_at": datetime.now().isoformat()
        }

        # If due_date is a datetime.date object, convert it to string
        if item.due_date and isinstance(item.due_date, date):
            # Convert to ISO format string YYYY-MM-DD
            update_data["due_date"] = item.due_date.isoformat()
        else:
            update_data["due_date"] = item.due_date

        print(f"Update data: {update_data}")
        
        # If the status is changed to completed, set the completed_at timestamp
        if item.status == "completed" and action_item["status"] != "completed":
            update_data["completed_at"] = datetime.now().isoformat()
        
        # If the status is changed from completed to something else, clear the completed_at timestamp
        if item.status != "completed" and action_item["status"] == "completed":
            update_data["completed_at"] = None
        
        response = supabase.table("action_items").update(update_data).eq("id", item_id).execute()

        print(f"Response data: {response.data}")
        
        if not response.data:
            raise HTTPException(status_code=500, detail="Failed to update action item")
        
        return response.data[0]
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating action item: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error updating action item: {str(e)}")

@router.delete("/action-items/{item_id}")
async def delete_action_item(
    item_id: str,
    user = Depends(get_current_user),
    supabase = Depends(get_supabase_client)
):
    """
    Delete an action item
    """
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Verify that the action item belongs to the user
        action_item_response = supabase.table("action_items").select("*, ai_advice(checkin_id)").eq("id", item_id).execute()
        
        if not action_item_response.data:
            raise HTTPException(status_code=404, detail="Action item not found")
        
        action_item = action_item_response.data[0]
        checkin_id = action_item["ai_advice"]["checkin_id"]
        
        checkin_response = supabase.table("career_checkins").select("user_id").eq("id", checkin_id).execute()
        
        if not checkin_response.data or checkin_response.data[0]["user_id"] != user.id:
            raise HTTPException(status_code=403, detail="Not authorized to delete this item")
        
        response = supabase.table("action_items").delete().eq("id", item_id).execute()
        
        return {"status": "success", "message": "Action item deleted successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting action item: {str(e)}")

@router.get("/growth-plans", response_model=List[GrowthPlanResponse])
async def get_growth_plans(
    user = Depends(get_current_user),
    supabase = Depends(get_supabase_client)
):
    """
    Get all saved growth plans for the current user
    """
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Get the user's check-ins
        checkins_response = supabase.table("career_checkins").select("id").eq("user_id", user.id).execute()
        
        if not checkins_response.data:
            return []
        
        checkin_ids = [checkin["id"] for checkin in checkins_response.data]
        
        # Get AI advice that's marked as saved, sorted by created_at
        advice_response = supabase.table("ai_advice") \
            .select("*, career_checkins(id, user_id, current_situation, specific_goal, advice_request, created_at)") \
            .in_("checkin_id", checkin_ids) \
            .order("created_at", desc=True) \
            .eq("saved", True).execute()
        
        if not advice_response.data:
            return []
        
        # Format response
        result = []
        for advice in advice_response.data:
            checkin = advice["career_checkins"]
            if not checkin:
                continue
                
            # Get action items for this growth plan
            action_items_response = supabase.table("action_items") \
                .select("*") \
                .eq("advice_id", advice["id"]) \
                .execute()
            
            action_items = action_items_response.data if action_items_response.data else []
                
            result.append({
                "id": advice["id"],
                "checkin_id": advice["checkin_id"],
                "current_situation": checkin["current_situation"],
                "specific_goal": checkin["specific_goal"],
                "advice_request": checkin["advice_request"],
                "ai_prompt": advice["ai_prompt"],
                "advice": advice["advice"],
                "created_at": checkin["created_at"],
                "action_items": action_items
            })
        
        return result
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching growth plans: {str(e)}")

@router.get("/growth-plan/{plan_id}", response_model=GrowthPlanResponse)
async def get_growth_plan(
    plan_id: str,
    user = Depends(get_current_user),
    supabase = Depends(get_supabase_client)
):
    """
    Get a specific growth plan by ID
    """
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Get the advice
        advice_response = supabase.table("ai_advice") \
            .select("*, career_checkins(id, user_id, current_situation, specific_goal, advice_request, created_at)") \
            .eq("id", plan_id) \
            .execute()
        
        if not advice_response.data:
            raise HTTPException(status_code=404, detail="Growth plan not found")
        
        advice = advice_response.data[0]
        checkin = advice["career_checkins"]
        
        if not checkin or checkin["user_id"] != user.id:
            raise HTTPException(status_code=403, detail="Not authorized to access this growth plan")
        
        # Get action items for this growth plan
        action_items_response = supabase.table("action_items") \
            .select("*") \
            .eq("advice_id", plan_id) \
            .execute()
        
        action_items = action_items_response.data if action_items_response.data else []
        
        return {
            "id": advice["id"],
            "checkin_id": advice["checkin_id"],
            "current_situation": checkin["current_situation"],
            "specific_goal": checkin["specific_goal"],
            "advice_request": checkin["advice_request"],
            "ai_prompt": advice["ai_prompt"],
            "advice": advice["advice"],
            "created_at": checkin["created_at"],
            "action_items": action_items
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching growth plan: {str(e)}")

@router.delete("/growth-plan/{plan_id}")
async def delete_growth_plan(
    plan_id: str,
    user = Depends(get_current_user),
    supabase = Depends(get_supabase_client)
):
    """
    Delete a growth plan (sets saved to false, doesn't actually delete)
    """
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Get the advice to confirm it belongs to the user
        advice_response = supabase.table("ai_advice").select("checkin_id").eq("id", plan_id).execute()
        
        if not advice_response.data:
            raise HTTPException(status_code=404, detail="Growth plan not found")
        
        checkin_id = advice_response.data[0]["checkin_id"]
        
        # Check if the checkin belongs to the user
        checkin_response = supabase.table("career_checkins").select("user_id").eq("id", checkin_id).execute()
        
        if not checkin_response.data or checkin_response.data[0]["user_id"] != user.id:
            raise HTTPException(status_code=403, detail="Not authorized to delete this growth plan")
        
        # Update the advice to mark as unsaved
        supabase.table("ai_advice").update({"saved": False}).eq("id", plan_id).execute()
        
        return {"status": "success", "message": "Growth plan deleted successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting growth plan: {str(e)}")


@router.get("/drafts", response_model=list[DraftResponse])
async def get_drafts(
    user = Depends(get_current_user),
    supabase = Depends(get_supabase_client)
):
    """
    Get unsaved advice drafts for the current user
    """
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Get the user's check-ins
        checkins_response = supabase.table("career_checkins").select("id").eq("user_id", user.id).execute()
        
        if not checkins_response.data:
            return []
        
        checkin_ids = [checkin["id"] for checkin in checkins_response.data]
        
        # Get AI advice that's not marked as saved, sorted by created_at
        advice_response = supabase.table("ai_advice") \
            .select("*, career_checkins(id, user_id, current_situation, specific_goal, advice_request, created_at)") \
            .in_("checkin_id", checkin_ids) \
            .order("created_at", desc=True) \
            .eq("saved", False).execute()
        
        if not advice_response.data:
            return []
        
        # Format response
        result = []
        for advice in advice_response.data:
            checkin = advice["career_checkins"]
            if not checkin:
                continue
                
            result.append({
                "id": advice["id"],
                "checkin_id": advice["checkin_id"],
                "current_situation": checkin["current_situation"],
                "specific_goal": checkin["specific_goal"],
                "advice_request": checkin["advice_request"],
                "ai_prompt": advice["ai_prompt"],
                "advice": advice["advice"],
                "created_at": checkin["created_at"]
            })
        
        return result
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching drafts: {str(e)}")

@router.delete("/draft/{draft_id}")
async def delete_draft(
    draft_id: str,
    user = Depends(get_current_user),
    supabase = Depends(get_supabase_client)
):
    """
    Delete a draft advice (not saved to growth plans)
    """
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Get the advice to confirm it belongs to the user
        advice_response = supabase.table("ai_advice").select("checkin_id").eq("id", draft_id).execute()
        
        if not advice_response.data:
            raise HTTPException(status_code=404, detail="Draft not found")
        
        checkin_id = advice_response.data[0]["checkin_id"]
        
        # Check if the checkin belongs to the user
        checkin_response = supabase.table("career_checkins").select("user_id").eq("id", checkin_id).execute()
        
        if not checkin_response.data or checkin_response.data[0]["user_id"] != user.id:
            raise HTTPException(status_code=403, detail="Not authorized to delete this draft")
        
        # Delete the advice
        supabase.table("ai_advice").delete().eq("id", draft_id).execute()
        
        return {"status": "success", "message": "Draft deleted successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting draft: {str(e)}")

# Helper functions
def generate_ai_prompt(form_data: CheckinRequest, profile: dict) -> str:
    """Generate an AI prompt from form data and user profile"""
    
    # Extract data from request
    current_situation = form_data.current_situation
    specific_goal = form_data.specific_goal
    advice_request = form_data.advice_request
    
    # Construct a prompt that includes all relevant information and request specific formatting
    return f"""
      I need career advice based on the following:
      
      ## My Background
      {f"Professional Background: {profile.get('professional_background', '')}" if profile.get('professional_background') else ''}
      {f"Current Role: {profile.get('current_job_role', '')}" if profile.get('current_job_role') else ''}
      {f"Years of Experience: {profile.get('years_experience', '')}" if profile.get('years_experience') else ''}
      {f"Skills: {', '.join(profile.get('skills', []))}" if profile.get('skills') else ''}
      {f"Certifications: {', '.join(profile.get('certifications', []))}" if profile.get('certifications') else ''}
      {f"Education: {profile.get('education', '')}" if profile.get('education') else ''}
      {f"Location: {profile.get('location', '')}" if profile.get('location') else ''}
      {f"Relevant Demographic Factors: {profile.get('demographic_factors', '')}" if profile.get('demographic_factors') else ''}
      {f"Overall Career Goals: {profile.get('career_goals', '')}" if profile.get('career_goals') else ''}
      
      ## Current Situation
      {current_situation}
      
      ## Specific Goal
      {specific_goal}
      
      ## Advice Requested
      {advice_request}
      
      Please provide personalized career advice addressing my specific situation and request. Format your response exactly as follows:

      # Career Advice

      ## 1. Analysis of Current Situation
      [Provide analysis of my current situation, strengths, and challenges]

      ## 2. Recommendations for Achieving Goals
      [Provide recommendations on how to achieve my goals]

      ## 3. Specific Action Items
      - Action item 1
      - Action item 2
      - Action item 3
      [List 3-5 specific, actionable steps I should take, each starting with a dash]

      ## 4. Additional Insights
      [Provide any additional insights based on my background, location, and industry trends]

      Please format your response using GitHub Flavored Markdown. Specifically:
      
      1. Use proper Markdown headers with # symbols
      2. For lists, use - or * for bullets, and 1. 2. etc. for numbered lists
      3. Use **bold** for emphasis
      4. Use proper Markdown tables with | for columns
      5. Use line breaks instead of <br> tags
      6. Use emojis directly (✅, 🔹) rather than HTML entities
    """


async def call_ai_service(prompt: str) -> str:
    """Call the AI service to generate advice via OpenRouter"""
    
    try:
        # Configure the OpenAI client to use OpenRouter
        client = OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=os.getenv("OPENROUTER_API_KEY"),
            # Optional HTTP headers for OpenRouter
            default_headers={
                "HTTP-Referer": "https://your-app-domain.com",  # Optional
                "X-Title": "Career Growth Advisor"              # Optional
            }
        )
        
        response = client.chat.completions.create(
            model="deepseek/deepseek-chat-v3-0324:free", 
            messages=[
                {"role": "system", "content": "You are a career advisor providing helpful, professional guidance."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
        )
        
        return response.choices[0].message.content
        
    except Exception as e:
        print(f"Error calling AI service: {str(e)}")
        raise    """Call the AI service to generate advice"""
    