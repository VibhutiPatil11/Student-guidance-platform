import json
from fastapi import APIRouter
from pydantic import BaseModel

from database.connection import SessionLocal
from database.models import AssessmentAttempt

router = APIRouter()


class AssessmentRequest(BaseModel):
    user_id: int
    total_score: int
    percentage: int
    answers: dict
    category_scores: dict


@router.post("/submit")
def submit_assessment(assessment: AssessmentRequest):
    db = SessionLocal()
    new_attempt = AssessmentAttempt(
        user_id=assessment.user_id,
        total_score=assessment.total_score,
        percentage=assessment.percentage,
        answers=json.dumps(assessment.answers),
        category_scores=json.dumps(assessment.category_scores)
    )
    db.add(new_attempt)
    db.commit()
    db.refresh(new_attempt)
    db.close()

    return {
        "success": True,
        "message": "Assessment Saved",
        "attempt_id": new_attempt.id,
        "score": assessment.total_score
    }


@router.get("/history/{user_id}")
def assessment_history(user_id: int):
    db = SessionLocal()
    attempts = db.query(AssessmentAttempt).filter(
        AssessmentAttempt.user_id == user_id
    ).order_by(AssessmentAttempt.created_at.desc()).all()
    db.close()

    return {
        "success": True,
        "history": [
            {
                "id": attempt.id,
                "total_score": attempt.total_score,
                "percentage": attempt.percentage,
                "answers": json.loads(attempt.answers or "{}"),
                "category_scores": json.loads(attempt.category_scores or "{}"),
                "created_at": attempt.created_at.isoformat()
            }
            for attempt in attempts
        ]
    }
