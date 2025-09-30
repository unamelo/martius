"""
SQLAlchemy User model.
"""
from sqlalchemy import Boolean, Column, Integer, String
from ..database import Base

class User(Base):
    """User model for authentication and profile information."""
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)  # Changed from Integer to String to support UUID
    email = Column(String, unique=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    is_active = Column(Boolean, default=True)
