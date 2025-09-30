"""
Script to initialize the database tables.
"""
from app.database import engine
from app.models.user import Base

def init_db():
    """Create database tables."""
    Base.metadata.create_all(bind=engine)

if __name__ == "__main__":
    print("Creating database tables...")
    init_db()
    print("Database tables created!")
