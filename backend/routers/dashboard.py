from fastapi import APIRouter

from database.connection import SessionLocal
from database.models import (
    StudentProfile,
    AssessmentAttempt,
    MentalHealthLog,
    CareerPrediction
)

import json

router = APIRouter()


@router.get("/{user_id}")
def dashboard(user_id: int):

    db = SessionLocal()

    try:

        profile = (
            db.query(StudentProfile)
            .filter(StudentProfile.user_id == user_id)
            .first()
        )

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

        latest_assessment = assessments[-1] if assessments else None
        latest_wellness = wellness[-1] if wellness else None
        latest_prediction = predictions[-1] if predictions else None

        return {
            "success": True,

            "profile": None if not profile else {
                "full_name": profile.full_name,
                "interests": profile.interests,
                "career_goal": profile.career_goal,
                "skills": profile.skills,
                "gpa": profile.gpa
            },

            "latest_assessment": None if not latest_assessment else {
                "score": latest_assessment.total_score,
                "percentage": latest_assessment.percentage,
                "category_scores": json.loads(
                    latest_assessment.category_scores or "{}"
                )
            },

            "latest_wellness": None if not latest_wellness else {
                "mood_score": latest_wellness.mood_score,
                "stress_level": latest_wellness.stress_level,
                "wellness_index": latest_wellness.wellness_index
            },

            "latest_prediction": None if not latest_prediction else {
                "career": latest_prediction.career_name,
                "confidence": latest_prediction.confidence
            },

            "assessment_count": len(assessments),
            "wellness_count": len(wellness),
            "prediction_count": len(predictions)
        }

    finally:
        db.close()