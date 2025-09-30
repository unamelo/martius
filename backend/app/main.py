"""
Main application entry point for FastAPI.
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from .routers import auth, users, checkin
from .config import CORS_ORIGINS

# Create FastAPI application
app = FastAPI(title="User Auth API")



# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=3600,
)

# Include routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(checkin.router)

# Root endpoint
@app.get("/")
async def root():
    """Root endpoint for API health check."""
    return {"message": "Welcome to the User Auth API"}
