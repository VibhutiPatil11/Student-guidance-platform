from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

from services.ai_service import ask_ai
from database.connection import SessionLocal
from database.models import AIChatHistory

router = APIRouter()


class AIRequest(BaseModel):
    question: str
    user_id: Optional[int] = None


@router.post("/chat")
def chat(data: AIRequest):

    answer = ask_ai(data.question)

    # persist chat history if user provided
    if data.user_id:
        db = SessionLocal()
        try:
            entry = AIChatHistory(
                user_id=data.user_id,
                question=data.question,
                response=answer
            )
            db.add(entry)
            db.commit()
        finally:
            db.close()

    return {"success": True, "response": answer}


@router.get("/history/{user_id}")
def chat_history(user_id: int):
    db = SessionLocal()
    try:
        rows = db.query(AIChatHistory).filter(AIChatHistory.user_id == user_id).order_by(AIChatHistory.created_at.desc()).all()
        history = [
            {"id": r.id, "question": r.question, "response": r.response, "created_at": r.created_at.isoformat()} for r in rows
        ]
        return {"success": True, "history": history}
    finally:
        db.close()