from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.oauth2 import get_current_user
from app.schemas import ChangePassword, ProfileUpdate
from app.auth import verify_password, hash_password

router = APIRouter(
    prefix="/profile",
    tags=["Profile"]
)


@router.get("/")
def get_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return {
    "full_name": current_user.full_name,
    "email": current_user.email,
    "phone": current_user.phone,
    "gender": current_user.gender,
    "date_of_birth": current_user.date_of_birth,
    "created_at": current_user.created_at
}


@router.put("/")
def update_profile(
    profile: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    current_user.full_name = profile.full_name
    current_user.phone = profile.phone
    current_user.gender = profile.gender
    current_user.date_of_birth = profile.date_of_birth

    db.commit()
    db.refresh(current_user)

    return {
        "message": "Profile updated successfully"
    }


@router.put("/change-password")
def change_password(
    passwords: ChangePassword,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if not verify_password(
        passwords.current_password,
        current_user.password
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect"
        )

    current_user.password = hash_password(
        passwords.new_password
    )

    db.commit()

    return {
        "message": "Password updated successfully"
    }