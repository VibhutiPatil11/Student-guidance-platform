from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

from database.connection import SessionLocal
from database.models import StudentProfile

router = APIRouter()


class ProfileRequest(BaseModel):
    user_id: int
    full_name: Optional[str] = ""
    age: Optional[str] = ""
    grade: Optional[str] = ""
    school: Optional[str] = ""
    interests: Optional[str] = ""
    career_goal: Optional[str] = ""
    skills: Optional[str] = ""
    goals: Optional[str] = ""
    gpa: Optional[str] = ""
    preferred_industries: Optional[str] = ""
    learning_style: Optional[str] = ""
    contact_email: Optional[str] = ""


@router.post("/save")
def save_profile(profile: ProfileRequest):
    db = SessionLocal()
    existing = db.query(StudentProfile).filter(
        StudentProfile.user_id == profile.user_id
    ).first()

    fields = [
        profile.full_name,
        profile.age,
        profile.grade,
        profile.school,
        profile.interests,
        profile.career_goal,
        profile.skills,
        profile.goals,
        profile.gpa,
        profile.preferred_industries,
        profile.learning_style,
        profile.contact_email,
    ]

    completion = sum(bool(value) for value in fields)
    completion_percentage = int((completion / len(fields)) * 100)

    if existing:
        existing.full_name = profile.full_name
        existing.age = profile.age
        existing.grade = profile.grade
        existing.school = profile.school
        existing.interests = profile.interests
        existing.career_goal = profile.career_goal
        existing.skills = profile.skills
        existing.goals = profile.goals
        existing.gpa = profile.gpa
        existing.preferred_industries = profile.preferred_industries
        existing.learning_style = profile.learning_style
        existing.contact_email = profile.contact_email
        existing.profile_completion = completion_percentage
    else:
        new_profile = StudentProfile(
            user_id=profile.user_id,
            full_name=profile.full_name,
            age=profile.age,
            grade=profile.grade,
            school=profile.school,
            interests=profile.interests,
            career_goal=profile.career_goal,
            skills=profile.skills,
            goals=profile.goals,
            gpa=profile.gpa,
            preferred_industries=profile.preferred_industries,
            learning_style=profile.learning_style,
            contact_email=profile.contact_email,
            profile_completion=completion_percentage,
        )
        db.add(new_profile)

    db.commit()
    db.close()

    return {"success": True, "message": "Profile Saved", "profile_completion": completion_percentage}


@router.get("/view/{user_id}")
def view_profile(user_id: int):
    db = SessionLocal()
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == user_id).first()
    db.close()

    if not profile:
        return {"success": False, "message": "Profile not found"}

    return {
        "success": True,
        "profile": {
            "user_id": profile.user_id,
            "full_name": profile.full_name,
            "age": profile.age,
            "grade": profile.grade,
            "school": profile.school,
            "interests": profile.interests,
            "career_goal": profile.career_goal,
            "skills": profile.skills,
            "goals": profile.goals,
            "gpa": profile.gpa,
            "preferred_industries": profile.preferred_industries,
            "learning_style": profile.learning_style,
            "contact_email": profile.contact_email,
            "profile_completion": profile.profile_completion,
        },
    }
