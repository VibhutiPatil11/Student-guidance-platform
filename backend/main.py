from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database.connection import engine
from database.models import Base

from routers.auth import router as auth_router
from routers.profile import router as profile_router
from routers.assessment import router as assessment_router
from routers.mental_health import router as mental_router
from routers.recommendations import router as recommendation_router
from routers.ai_mentor import router as ai_router
from routers.dashboard import router as dashboard_router
from routers.analytics import router as analytics_router

app = FastAPI(
    title="EduPath API"
)

Base.metadata.create_all(
    bind=engine
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    auth_router,
    prefix="/auth",
    tags=["Authentication"]
)

app.include_router(
    profile_router,
    prefix="/profile",
    tags=["Profile"]
)

app.include_router(
    assessment_router,
    prefix="/assessment",
    tags=["Assessment"]
)

app.include_router(
    mental_router,
    prefix="/mental-health",
    tags=["Mental Health"]
)

app.include_router(
    recommendation_router,
    prefix="/recommendations",
    tags=["Recommendations"]
)

app.include_router(
    ai_router,
    prefix="/ai",
    tags=["AI Mentor"]
)

app.include_router(
    dashboard_router,
    prefix="/dashboard",
    tags=["Dashboard"]
)

app.include_router(
    analytics_router,
    prefix="/analytics",
    tags=["Analytics"]
)

@app.get("/")
def root():

    return {
        "message": "EduPath API Running"
    }