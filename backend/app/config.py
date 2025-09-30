"""
Configuration settings for the FastAPI application.
"""

from datetime import timedelta
from typing import List
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# CORS settings
DEFAULT_CORS_ORIGINS = "http://localhost:3000,http://localhost:5173,http://127.0.0.1:5173,http://127.0.0.1:3000"
CORS_ORIGINS: List[str] = os.getenv("CORS_ORIGINS", "").split(",") if os.getenv("CORS_ORIGINS") else DEFAULT_CORS_ORIGINS.split(",")
print(f"Loaded CORS origins: {CORS_ORIGINS}")  # Debug print

# Supabase configuration (loaded from .env, no hardcoded values)
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
SUPABASE_BUCKET = os.getenv("SUPABSE_BUCKET")

# Validate environment variables
if not all([SUPABASE_URL, SUPABASE_KEY, SUPABASE_BUCKET]):
    raise EnvironmentError("Missing required Supabase environment variables: SUPABASE_URL, SUPABASE_KEY, or SUPABASE_BUCKET")