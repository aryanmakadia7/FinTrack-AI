
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from decimal import Decimal

from backend.app.core.database import get_db
from backend.app.models import SavingsGoal, User
from backend.app.api.auth import get_current_user


router = APIRouter(
    prefix="/savings-goals",
    tags=["Savings Goals"]
)


# ----------------------------------------
# REQUEST MODELS
# ----------------------------------------

class SavingsGoalCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)

    target_amount: Decimal = Field(gt=0)

    current_amount: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    target_date: datetime


class SavingsGoalUpdate(BaseModel):
    name: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    target_amount: Optional[Decimal] = Field(
        default=None,
        gt=0
    )

    current_amount: Optional[Decimal] = Field(
        default=None,
        ge=0
    )

    target_date: Optional[datetime] = None


# ----------------------------------------
# CREATE SAVINGS GOAL
# ----------------------------------------

@router.post("/")
def create_savings_goal(
    goal_data: SavingsGoalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if goal_data.current_amount > goal_data.target_amount:
        raise HTTPException(
            status_code=400,
            detail="Current savings cannot exceed target amount"
        )

    new_goal = SavingsGoal(
        user_id=current_user.id,
        name=goal_data.name.strip(),
        target_amount=goal_data.target_amount,
        current_amount=goal_data.current_amount,
        target_date=goal_data.target_date
    )

    try:
        db.add(new_goal)
        db.commit()
        db.refresh(new_goal)

        return {
            "message": "Savings goal created successfully!",
            "goal": {
                "id": new_goal.id,
                "name": new_goal.name,
                "target_amount": new_goal.target_amount,
                "current_amount": new_goal.current_amount,
                "target_date": new_goal.target_date
            }
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Could not create savings goal"
        )


# ----------------------------------------
# GET ALL SAVINGS GOALS
# ----------------------------------------

@router.get("/")
def get_savings_goals(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    goals = db.query(SavingsGoal).filter(
        SavingsGoal.user_id == current_user.id
    ).order_by(
        SavingsGoal.target_date.asc()
    ).all()

    return {
        "total_goals": len(goals),

        "goals": [
            {
                "id": goal.id,
                "name": goal.name,
                "target_amount": goal.target_amount,
                "current_amount": goal.current_amount,
                "target_date": goal.target_date,

                "remaining_amount": max(
                    Decimal("0.00"),
                    goal.target_amount - goal.current_amount
                ),

                "progress_percentage": round(
                    float(
                        goal.current_amount /
                        goal.target_amount * 100
                    ),
                    2
                )
            }
            for goal in goals
        ]
    }


# ----------------------------------------
# UPDATE SAVINGS GOAL
# ----------------------------------------

@router.patch("/{goal_id}")
def update_savings_goal(
    goal_id: int,
    goal_data: SavingsGoalUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    goal = db.query(SavingsGoal).filter(
        SavingsGoal.id == goal_id,
        SavingsGoal.user_id == current_user.id
    ).first()

    if not goal:
        raise HTTPException(
            status_code=404,
            detail="Savings goal not found"
        )

    update_data = goal_data.dict(exclude_unset=True)

    # Do not accept blank names
    if "name" in update_data:
        if update_data["name"] is None:
            raise HTTPException(
                status_code=400,
                detail="Goal name cannot be empty"
            )
        update_data["name"] = update_data["name"].strip()

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No update information provided"
        )

    new_target = update_data.get(
        "target_amount",
        goal.target_amount
    )

    new_current = update_data.get(
        "current_amount",
        goal.current_amount
    )

    if new_target is None or new_current is None:
        raise HTTPException(
            status_code=400,
            detail="Target and current amounts cannot be empty"
        )

    if new_current > new_target:
        raise HTTPException(
            status_code=400,
            detail="Current savings cannot exceed target amount"
        )

    try:
        for field, value in update_data.items():
            setattr(goal, field, value)

        db.commit()
        db.refresh(goal)

        return {
            "message": "Savings goal updated successfully!",
            "goal": {
                "id": goal.id,
                "name": goal.name,
                "target_amount": goal.target_amount,
                "current_amount": goal.current_amount,
                "target_date": goal.target_date
            }
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Could not update savings goal"
        )


# ----------------------------------------
# DELETE SAVINGS GOAL
# ----------------------------------------

@router.delete("/{goal_id}")
def delete_savings_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    goal = db.query(SavingsGoal).filter(
        SavingsGoal.id == goal_id,
        SavingsGoal.user_id == current_user.id
    ).first()

    if not goal:
        raise HTTPException(
            status_code=404,
            detail="Savings goal not found"
        )

    try:
        db.delete(goal)
        db.commit()

        return {
            "message": "Savings goal deleted successfully!"
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Could not delete savings goal"
        )


@router.get("/{goal_id}/progress")
def get_savings_goal_progress(
    goal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    goal = db.query(SavingsGoal).filter(
        SavingsGoal.id == goal_id,
        SavingsGoal.user_id == current_user.id
    ).first()

    if not goal:
        raise HTTPException(
            status_code=404,
            detail="Savings goal not found."
        )

    remaining = goal.target_amount - goal.current_amount

    progress = (
        float(goal.current_amount / goal.target_amount * 100)
        if goal.target_amount > 0
        else 0
    )

    return {
        "goal_id": goal.id,
        "goal_name": goal.name,
        "target_amount": float(goal.target_amount),
        "current_amount": float(goal.current_amount),
        "remaining_amount": float(max(remaining, 0)),
        "progress_percentage": round(progress, 2),
        "is_completed": goal.current_amount >= goal.target_amount,
        "currency": "INR"
    }
