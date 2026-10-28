from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.core.config import settings
from app.core.database import Base, engine, SessionLocal
from app.core.seed import seed_database

# Import routers
from app.api.v1.endpoints import (
    auth,
    crops,
    smart_farming,
    ai_assistant,
    disease,
    hub,
    marketplace,
    contact,
    finance
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create tables and seed default baseline data
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield
    # Shutdown logic if any

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Production-ready FastAPI backend for AgriVanta Smart Agriculture Platform. Integrates Crop Guides, Live Weather, Multilingual AI Assistant, Farmer Hub Discussions, Marketplace Catalog & Orders, Contact Messaging, and Farm Finance & Expense Tracking.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS Middleware for Frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.CORS_ORIGINS.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health Check
@app.get("/health", tags=["System"])
def health_check():
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "database": "connected",
        "version": "1.0.0"
    }

# Register API v1 Routers
API_V1_PREFIX = "/api/v1"
app.include_router(auth.router, prefix=API_V1_PREFIX)
app.include_router(crops.router, prefix=API_V1_PREFIX)
app.include_router(smart_farming.router, prefix=API_V1_PREFIX)
app.include_router(ai_assistant.router, prefix=API_V1_PREFIX)
app.include_router(disease.router, prefix=API_V1_PREFIX)
app.include_router(hub.router, prefix=API_V1_PREFIX)
app.include_router(marketplace.router, prefix=API_V1_PREFIX)
app.include_router(contact.router, prefix=API_V1_PREFIX)
app.include_router(finance.router, prefix=API_V1_PREFIX)
