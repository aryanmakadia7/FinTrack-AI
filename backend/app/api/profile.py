
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.models import User
from backend.app.api.auth import get_current_user


router = APIRouter(
    prefix="/profile",
    tags=["User Profile"]
)


class ProfileUpdate(BaseModel):
    full_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    currency_preference: str | None = Field(
        default=None,
        min_length=3,
        max_length=10
    )


@router.get("/")
def get_profile(
    current_user: User = Depends(get_current_user)
):
    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "currency_preference": current_user.currency_preference,
        "is_active": current_user.is_active,
        "created_at": current_user.created_at
    }


@router.patch("/")
def update_profile(
    profile_data: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    updates = profile_data.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=400,
            detail="No profile changes were provided."
        )

    if "currency_preference" in updates:
        currency = updates["currency_preference"].upper()

        if currency not in ["INR", "USD", "EUR", "GBP"]:
            raise HTTPException(
                status_code=400,
                detail="Unsupported currency preference."
            )

        updates["currency_preference"] = currency

    for key, value in updates.items():
        setattr(current_user, key, value)

    try:
        db.commit()
        db.refresh(current_user)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update profile."
        )

    return {
        "message": "Profile updated successfully.",
        "profile": {
            "id": current_user.id,
            "full_name": current_user.full_name,
            "email": current_user.email,
            "currency_preference": current_user.currency_preference
        }
    }
