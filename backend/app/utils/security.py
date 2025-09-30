"""
Security utilities for authentication using Supabase SDK.
"""
from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from ..database import get_supabase_client
from ..schemas.token import TokenData
from ..schemas.user import User

# Password hashing context
# deprecated="auto" means that the CryptContext will automatically handle 
# deprecation of the algorithm, if specified in the scheme
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# OAuth2 password bearer scheme
# It extracts the Authorization header from the incoming request.
# It checks if the header starts with "Bearer ".
# If so, it extracts the token (the part after "Bearer ") and makes it available
# as the token argument to get_current_user.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against a hash."""
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """Hash a password for storing."""
    return pwd_context.hash(password)

def get_user(username: str):
    """Get a user by username/email using Supabase."""
    supabase = get_supabase_client()
    try:
        # Fetch the users - list_users() returns a list directly
        users_list = supabase.auth.admin.list_users()
        
        # Iterate through the list to find the matching user
        for user in users_list:
            if user.email == username:
                # Get username from metadata if available
                user_username = username
                if hasattr(user, 'user_metadata') and user.user_metadata:
                    if isinstance(user.user_metadata, dict) and 'username' in user.user_metadata:
                        user_username = user.user_metadata.get('username', username)
                
                print(f"User found: {user}")
                
                return User(
                    id=user.id,
                    email=user.email,
                    username=user_username,
                    is_active=True
                )
    except Exception as e:
        print(f"User retrieval error: {str(e)}")
    
    return None

def authenticate_user(username: str, password: str):
    """Authenticate a user by username and password using Supabase."""
    supabase = get_supabase_client()
    try:
        # Use Supabase's sign-in method to authenticate
        response = supabase.auth.sign_in_with_password({
            "email": username,
            "password": password
        })

        print(f"Authentication response: {response.user}")
        
        if response.user:
            # Get username from user_metadata if available, otherwise use email
            user_username = username
            if hasattr(response.user, 'user_metadata') and response.user.user_metadata:
                if isinstance(response.user.user_metadata, dict) and 'username' in response.user.user_metadata:
                    user_username = response.user.user_metadata.get('username', username)
            
            # Return our User model with data from Supabase Auth user
            return User(
                id=response.user.id,
                email=response.user.email,
                username=user_username,
                is_active=True  # Assume active if authentication succeeds
            )
    except Exception as e:
        print(f"Authentication error: {str(e)}")
        pass
    return False

async def get_current_user(token: str = Depends(oauth2_scheme)):
    """Get the current user from Supabase session token."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        # Get Supabase client
        supabase = get_supabase_client()
        
        # Get the current user with the access token
        user_response = supabase.auth.get_user(token)
        
        if not user_response or not hasattr(user_response, 'user'):
            raise credentials_exception
            
        # Access the actual user data from the response
        user = user_response.user
        
        # Create a User object from the Supabase user data
        return User(
            id=user.id,
            email=user.email,
            username=user.email,  # Use email as username for now
            is_active=True
        )
        
    except Exception as e:
        print(f"Error getting current user: {str(e)}")
        # Only print the user object if it exists in the local scope
        if 'user_response' in locals():
            print(f"User response object: {user_response}")
        raise credentials_exception

async def get_current_active_user(current_user: User = Depends(get_current_user)):
    """Check if the current user is active."""
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user
