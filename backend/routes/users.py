from fastapi import APIRouter, Depends, HTTPException,Form
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.auth import hash_password
from app.schemas import UserCreate, UserResponse, UserLogin, Token
from app.auth import (
    hash_password,
    verify_password,
    create_access_token,
    create_password_reset_token,
    verify_password_reset_token
)


router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


@router.post("/register", response_model=UserResponse)
def register_user(user: UserCreate, db: Session = Depends(get_db)):

    # Check if email already exists
    existing_user = db.query(User).filter(User.email == user.email).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered."
        )

    # Hash password
    hashed_password = hash_password(user.password)

    # Create new user
    new_user = User(
        full_name=user.full_name,
        email=user.email,
        password=hashed_password,
        phone=user.phone,
        gender=user.gender,
        date_of_birth=user.date_of_birth
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user

@router.post("/login", response_model=Token)
def login_user(
    user: UserLogin,
    db: Session = Depends(get_db)
):

    # Find user by email
    db_user = db.query(User).filter(
        User.email == user.email
    ).first()

    # Check if user exists
    if not db_user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    # Verify password
    if not verify_password(user.password, db_user.password):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    # Generate JWT
    access_token = create_access_token(
        data={"sub": db_user.email}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }

from app.oauth2 import get_current_user
from fastapi import Depends

@router.get("/profile", response_model=UserResponse)
def get_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user



@router.post("/forgot-password")
def forgot_password(
    email: str,
    db: Session = Depends(get_db)
):
    # Find user
    user = db.query(User).filter(
        User.email == email
    ).first()

    # If email doesn't exist
    if not user:
        raise HTTPException(
            status_code=404,
            detail="Email not registered."
        )

    # Create reset token
    reset_token = create_password_reset_token(
        user.email
    )

    return {
        "message": "Reset password page ready.",
        "reset_token": reset_token
    }

@router.post("/reset-password")
def reset_password(
    email: str = Form(...),
    new_password: str = Form(...),
    db: Session = Depends(get_db)
):
    # Find user
    user = db.query(User).filter(
        User.email == email
    ).first()

    # Check email
    if not user:
        raise HTTPException(
            status_code=404,
            detail="Email not registered."
        )

    # Hash new password
    user.password = hash_password(new_password)

    # Save changes
    db.commit()
    db.refresh(user)

    return {
        "message": "Password reset successfully."
    }