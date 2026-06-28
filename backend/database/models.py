from datetime import datetime
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    DateTime,
    ForeignKey
)


class Base(DeclarativeBase):
    pass


class User(Base):

    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    username = Column(
        String,
        unique=True,
        nullable=False
    )

    password = Column(
        String,
        nullable=False
    )


class StudentProfile(Base):

    __tablename__ = "student_profiles"

    id = Column(
        Integer,
        primary_key=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id")
    )

    full_name = Column(String)
    age = Column(String)
    grade = Column(String)
    school = Column(String)
    interests = Column(String)
    career_goal = Column(String)
    skills = Column(String)
    goals = Column(String)
    gpa = Column(String)
    preferred_industries = Column(String)
    learning_style = Column(String)
    contact_email = Column(String)
    profile_completion = Column(Integer, default=0)
    updated_at = Column(DateTime, default=datetime.utcnow)


class AssessmentAttempt(Base):

    __tablename__ = "assessment_attempts"

    id = Column(
        Integer,
        primary_key=True
    )

    user_id = Column(Integer, ForeignKey("users.id"))
    total_score = Column(Integer)
    percentage = Column(Integer)
    answers = Column(String)
    category_scores = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)


class AssessmentCategoryScore(Base):

    __tablename__ = "assessment_category_scores"

    id = Column(
        Integer,
        primary_key=True
    )

    user_id = Column(Integer, ForeignKey("users.id"))
    technical_score = Column(Integer, default=0)
    analytical_score = Column(Integer, default=0)
    leadership_score = Column(Integer, default=0)
    creativity_score = Column(Integer, default=0)
    business_score = Column(Integer, default=0)
    project_score = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)


class MentalHealthLog(Base):

    __tablename__ = "mental_health_logs"

    id = Column(Integer, primary_key=True)

    user_id = Column(Integer, ForeignKey("users.id"))

    mood_score = Column(Integer)

    stress_level = Column(String)

    wellness_index = Column(Float, default=0)

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )


class CareerPrediction(Base):

    __tablename__ = "career_predictions"

    id = Column(Integer, primary_key=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id")
    )

    assessment_attempt_id = Column(
        Integer,
        nullable=True
    )

    mental_health_log_id = Column(
        Integer,
        nullable=True
    )

    career_name = Column(String)

    confidence = Column(
        Float,
        default=0
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )


class AIChatHistory(Base):

    __tablename__ = "ai_chat_history"

    id = Column(
        Integer,
        primary_key=True
    )

    user_id = Column(Integer, ForeignKey("users.id"))
    question = Column(String)
    response = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)