from fastapi import APIRouter
from pydantic import BaseModel
import hashlib

from database.connection import SessionLocal
from database.models import User
from utils.auth_utils import create_access_token

router = APIRouter()


class RegisterRequest(BaseModel):
    username: str
    password: str


class LoginRequest(BaseModel):
    username: str
    password: str


@router.post("/register")
def register(user: RegisterRequest):
    db = SessionLocal()
    existing_user = db.query(User).filter(
        User.username == user.username
    ).first()

    if existing_user:
        db.close()
        return {
            "success": False,
            "message": "Username already exists"
        }

    hashed_password = hashlib.sha256(
        user.password.encode()
    ).hexdigest()

    new_user = User(
        username=user.username,
        password=hashed_password
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    db.close()

    token = create_access_token({
        "sub": new_user.username,
        "user_id": new_user.id
    })

    return {
        "success": True,
        "message": "User registered successfully",
        "token": token,
        "user": {
            "id": new_user.id,
            "username": new_user.username
        }
    }


@router.post("/login")
def login(user: LoginRequest):
    db = SessionLocal()
    existing_user = db.query(User).filter(
        User.username == user.username
    ).first()

    if not existing_user:
        db.close()
        return {
            "success": False,
            "message": "User not found"
        }

    valid_password = (
        hashlib.sha256(
            user.password.encode()
        ).hexdigest()
        ==
        existing_user.password
    )

    if not valid_password:
        db.close()
        return {
            "success": False,
            "message": "Invalid password"
        }

    token = create_access_token({
        "sub": existing_user.username,
        "user_id": existing_user.id
    })

    db.close()

    return {
        "success": True,
        "message": "Login successful",
        "token": token,
        "user": {
            "id": existing_user.id,
            "username": existing_user.username
        }
    }
