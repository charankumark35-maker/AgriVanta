import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings

# Prefer Postgres if provided by Vercel/Neon/Render, otherwise fall back to DATABASE_URL
database_url = settings.DATABASE_URL
postgres_env_url = os.environ.get("POSTGRES_URL") or os.environ.get("POSTGRES_PRISMA_URL")
if postgres_env_url and database_url.startswith("sqlite"):
    database_url = postgres_env_url

# Normalize Render/Heroku/Neon postgres:// URLs for SQLAlchemy 2.0
if database_url.startswith("postgres://"):
    database_url = database_url.replace("postgres://", "postgresql://", 1)

# On Vercel serverless, the project directory is read-only; only /tmp is writable
if os.environ.get("VERCEL") and database_url.startswith("sqlite:///./"):
    database_url = "sqlite:////tmp/agrivanta.db"

# Configure engine with connection pool & SQLite compatibility
connect_args = {}
if database_url.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    database_url,
    connect_args=connect_args,
    pool_pre_ping=True
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    """FastAPI dependency for database sessions"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
