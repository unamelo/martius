"""
User router for user management.
"""
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status

from ..schemas.user_profile import UserProfileResponse,UserProfileCreate
from ..database import get_supabase_client
from ..utils.security import get_password_hash, get_current_active_user, oauth2_scheme

from ..schemas.user import UserCreate, UserResponse, User, UserBase
from typing import Optional

router = APIRouter(
    prefix="/users",
    tags=["users"],
    responses={404: {"description": "Not found"}},
)

# Helper functions
def get_user_by_email(email: str):
    """Get a user by email."""
    supabase = get_supabase_client()
    try:
        response = supabase.auth.admin.get_user_by_email(email)
        return response.user if response.user else None
    except Exception as e:
        print(f"Error fetching user by email: {email}")
        print(f"Error details: {str(e)}")
        return None

def get_user_by_username(username: str):
    """Get a user by username."""
    # In Supabase Auth, email is used as the username
    return get_user_by_email(username)

def create_user(user: UserCreate):
    """Create a new user."""
    supabase = get_supabase_client()
    
    try:       
         # First check if user already exists
        existing_user = get_user_by_email(user.email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"User with email {user.email} already exists"
            )
            
        # Prepare user metadata, use email as username if none provided
        username = user.username if user.username else user.email
        
        # First, make sure we're logged out before creating a new user
        try:
            supabase.auth.sign_out()
        except Exception:
            # Ignore errors during sign out
            pass
            
        # Setup user data
        user_data = {
            "email": user.email,
            "password": user.password,
            "email_confirm": True,  # Skip email verification
            "user_metadata": {
                "username": username  # Store username in user metadata
            }
        }
        
        # Create the user
        response = supabase.auth.admin.create_user(user_data)
        
        if response.user:            
            # Use email as username if no username is provided
            user_username = getattr(user, 'username', user.email)
            if hasattr(response.user, 'user_metadata') and response.user.user_metadata:
                if isinstance(response.user.user_metadata, dict) and 'username' in response.user.user_metadata:
                    user_username = response.user.user_metadata.get('username', user_username)
            
            # Convert to our User model
            return User(
                id=response.user.id,
                email=response.user.email,
                username=user_username,
                is_active=True  # New users are active by default
            )
        return None

    except HTTPException as he:
        # Re-raise HTTP exceptions
        raise he
    except Exception as e:
        # Log the actual exception for debugging
        import traceback
        print(f"Error creating user: {str(e)}")
        print(traceback.format_exc())
        
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Error creating user: {str(e)}"
        )

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user: UserCreate):
    """Register a new user."""
    # Create new user
    return create_user(user=user)

@router.get("/me", response_model=UserResponse)
async def read_users_me(current_user: User = Depends(get_current_active_user)):
    """Get current user profile."""
    return current_user


@router.get("/profile", response_model=Optional[UserProfileResponse])
async def get_profile(current_user: User = Depends(get_current_active_user)):
    user_id = current_user.id
    
    # Get user profile from Supabase
    supabase = get_supabase_client()
    try:
        # First check if a profile exists by using .maybe_single()
        response = supabase.from_("user_profile").select("*").eq("user_id", user_id).maybe_single().execute()
        # Check if we have data
        if response and hasattr(response, 'data') and response.data:
            # Profile exists, return it
            return UserProfileResponse(**response.data)
        else:
            return None
    except Exception as e:
        print(f"Error fetching user profile: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.post("/logout")
async def logout(token: str = None):
    """Log out the current user."""
    supabase = get_supabase_client()
    
    try:
        # Use Supabase's signOut method to properly terminate the session
        supabase.auth.sign_out()
        print("User signed out successfully")
    except Exception as e:
        print(f"Error during signout: {str(e)}")
        # We'll still return success since we want the frontend to clear tokens
    
    return {"message": "Successfully logged out"}


@router.post("/profile", response_model=UserProfileResponse) 
async def upsert_profile(profile: UserProfileCreate, current_user: User = Depends(get_current_active_user)):
    user_id = current_user.id
    
    # Create user profile in Supabase
    supabase = get_supabase_client()
    try:
        # Important: Add the onConflict parameter to the upsert operation
        response = supabase.from_("user_profile").upsert(
            {
                "user_id": user_id,
                **profile.model_dump(exclude_unset=True),
                "updated_at": datetime.now().isoformat()
            },
            on_conflict="user_id"  # Specify the conflict column
        ).execute()
        
        if response and hasattr(response, 'data') and response.data:
            return UserProfileResponse(**response.data[0])
        else:
            raise HTTPException(status_code=400, detail="Failed to create/update profile")
    except Exception as e:
        print(f"Error upserting user profile: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")