from fastapi import APIRouter
from pydantic import BaseModel

from database.connection import SessionLocal
from database.models import CareerPrediction

from services.recommendation_service import predict_career

router = APIRouter()


class RecommendationRequest(BaseModel):

    user_id: int

    assessment_score: int

    wellness_score: int

    interest: str

    assessment_attempt_id: int | None = None

    mental_health_log_id: int | None = None


@router.post("/generate")
def generate(data: RecommendationRequest):

    career = predict_career(
        data.assessment_score,
        data.wellness_score,
        data.interest
    )

    db = SessionLocal()

    try:

        prediction = CareerPrediction(
            user_id=data.user_id,
            assessment_attempt_id=data.assessment_attempt_id,
            mental_health_log_id=data.mental_health_log_id,
            career_name=career,
            confidence=0.85
        )

        db.add(prediction)
        db.commit()
        db.refresh(prediction)

        return {
            "success": True,
            "career": career,
            "prediction_id": prediction.id
        }

    finally:
        db.close()


@router.get("/history/{user_id}")
def history(user_id: int):

    db = SessionLocal()

    try:

        rows = (
            db.query(CareerPrediction)
            .filter(CareerPrediction.user_id == user_id)
            .all()
        )

        return {
            "success": True,
            "history": [
                {
                    "id": row.id,
                    "career": row.career_name,
                    "confidence": row.confidence
                }
                for row in rows
            ]
        }

    finally:
        db.close()