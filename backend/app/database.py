"""
Database connection and session management using Supabase SDK.
"""

from supabase import create_client, Client
from .config import SUPABASE_URL, SUPABASE_KEY  # Import from config.py

# Initialize Supabase client
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Function to get Supabase client (for dependency injection in FastAPI)
def get_supabase_client():
    return supabase