from fastapi import APIRouter
from pydantic import BaseModel

from database.connection import SessionLocal
from database.models import MentalHealthLog

router = APIRouter()


class MentalHealthRequest(BaseModel):
    user_id: int
    mood_score: int
    stress_level: str


@router.post("/submit")
def submit_mental_health(data: MentalHealthRequest):

    db = SessionLocal()

    try:

        entry = MentalHealthLog(
            user_id=data.user_id,
            mood_score=data.mood_score,
            stress_level=data.stress_level,
            wellness_index=float(data.mood_score) / 25.0
        )

        db.add(entry)
        db.commit()
        db.refresh(entry)

        return {
            "success": True,
            "mental_health_log_id": entry.id,
            "wellness_index": entry.wellness_index
        }

    finally:
        db.close()


@router.get("/history/{user_id}")
def mental_history(user_id: int):

    db = SessionLocal()

    try:

        rows = (
            db.query(MentalHealthLog)
            .filter(MentalHealthLog.user_id == user_id)
            .all()
        )

        return {
            "success": True,
            "history": [
                {
                    "id": row.id,
                    "mood_score": row.mood_score,
                    "stress_level": row.stress_level,
                    "wellness_index": row.wellness_index
                }
                for row in rows
            ]
        }

    finally:
        db.close()