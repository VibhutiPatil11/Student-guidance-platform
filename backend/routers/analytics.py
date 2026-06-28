from fastapi import APIRouter

from database.connection import SessionLocal
from database.models import (
    AssessmentAttempt,
    MentalHealthLog,
    CareerPrediction
)

router = APIRouter()


@router.get("/{user_id}")
def analytics(user_id: int):

    db = SessionLocal()

    try:

        assessments = (
            db.query(AssessmentAttempt)
            .filter(AssessmentAttempt.user_id == user_id)
            .all()
        )

        wellness = (
            db.query(MentalHealthLog)
            .filter(MentalHealthLog.user_id == user_id)
            .all()
        )

        predictions = (
            db.query(CareerPrediction)
            .filter(CareerPrediction.user_id == user_id)
            .all()
        )

        return {

            "success": True,

            "assessment_trend": [
                {
                    "attempt_id": a.id,
                    "score": a.total_score,
                    "percentage": a.percentage
                }
                for a in assessments
            ],

            "wellness_trend": [
                {
                    "log_id": w.id,
                    "mood_score": w.mood_score,
                    "stress_level": w.stress_level,
                    "wellness_index": w.wellness_index
                }
                for w in wellness
            ],

            "career_history": [
                {
                    "prediction_id": p.id,
                    "career": p.career_name,
                    "confidence": p.confidence
                }
                for p in predictions
            ]
        }

    finally:
        db.close()