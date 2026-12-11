
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field

from backend.app.core.database import get_db
from backend.app.models import Budget, Category, User
from backend.app.api.auth import get_current_user
from decimal import Decimal
from backend.app.models import Transaction

router = APIRouter(
    prefix="/budgets",
    tags=["Budgets"]
)


# ----------------------------------------
# REQUEST MODEL
# ----------------------------------------

class BudgetCreate(BaseModel):
    category_id: int
    monthly_limit: float = Field(gt=0)
    month: int = Field(ge=1, le=12)
    year: int = Field(ge=2020, le=2100)


# ----------------------------------------
# CREATE BUDGET
# ----------------------------------------

@router.post("/")
def create_budget(
    budget_data: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Check whether the category exists and is an expense category
    category = db.query(Category).filter(
        Category.id == budget_data.category_id,
        Category.type == "EXPENSE",
        (
            (Category.user_id == None) |
            (Category.user_id == current_user.id)
        )
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Expense category not found"
        )

    # Prevent duplicate budgets for the same category and month
    existing_budget = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.category_id == budget_data.category_id,
        Budget.month == budget_data.month,
        Budget.year == budget_data.year
    ).first()

    if existing_budget:
        raise HTTPException(
            status_code=400,
            detail="A budget already exists for this category and month"
        )

    new_budget = Budget(
        user_id=current_user.id,
        category_id=budget_data.category_id,
        monthly_limit=budget_data.monthly_limit,
        month=budget_data.month,
        year=budget_data.year
    )

    try:
        db.add(new_budget)
        db.commit()
        db.refresh(new_budget)

        return {
            "message": "Budget created successfully!",
            "budget": {
                "id": new_budget.id,
                "category_id": new_budget.category_id,
                "monthly_limit": new_budget.monthly_limit,
                "month": new_budget.month,
                "year": new_budget.year
            }
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not create budget"
        )


# ----------------------------------------
# GET ALL USER BUDGETS
# ----------------------------------------

@router.get("/")
def get_budgets(
    month: int = None,
    year: int = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    query = db.query(Budget).filter(
        Budget.user_id == current_user.id
    )

    if month is not None:
        if month < 1 or month > 12:
            raise HTTPException(
                status_code=400,
                detail="Month must be between 1 and 12"
            )
        query = query.filter(Budget.month == month)

    if year is not None:
        query = query.filter(Budget.year == year)

    budgets = query.order_by(
        Budget.year.desc(),
        Budget.month.desc()
    ).all()

    return {
        "total_budgets": len(budgets),
        "budgets": [
            {
                "id": budget.id,
                "category_id": budget.category_id,
                "monthly_limit": budget.monthly_limit,
                "month": budget.month,
                "year": budget.year
            }
            for budget in budgets
        ]
    }


# ----------------------------------------
# DELETE BUDGET
# ----------------------------------------

@router.delete("/{budget_id}")
def delete_budget(
    budget_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    budget = db.query(Budget).filter(
        Budget.id == budget_id,
        Budget.user_id == current_user.id
    ).first()

    if not budget:
        raise HTTPException(
            status_code=404,
            detail="Budget not found"
        )

    try:
        db.delete(budget)
        db.commit()

        return {
            "message": "Budget deleted successfully!"
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not delete budget"
        )

from datetime import datetime
from zoneinfo import ZoneInfo
from sqlalchemy import func


@router.get("/{budget_id}/progress")
def get_budget_progress(
    budget_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    budget = db.query(Budget).filter(
        Budget.id == budget_id,
        Budget.user_id == current_user.id
    ).first()

    if not budget:
        raise HTTPException(
            status_code=404,
            detail="Budget not found."
        )

    timezone = ZoneInfo("Asia/Kolkata")

    month_start = datetime(
        budget.year,
        budget.month,
        1,
        tzinfo=timezone
    )

    if budget.month == 12:
        next_month = datetime(
            budget.year + 1,
            1,
            1,
            tzinfo=timezone
        )
    else:
        next_month = datetime(
            budget.year,
            budget.month + 1,
            1,
            tzinfo=timezone
        )

    spent = db.query(
        func.coalesce(func.sum(Transaction.amount), 0)
    ).filter(
        Transaction.user_id == current_user.id,
        Transaction.category_id == budget.category_id,
        Transaction.transaction_type == "EXPENSE",
        Transaction.transaction_date >= month_start,
        Transaction.transaction_date < next_month
    ).scalar()

    spent = Decimal(str(spent))
    remaining = budget.monthly_limit - spent

    percentage_used = (
        float(spent / budget.monthly_limit * 100)
        if budget.monthly_limit > 0
        else 0
    )

    return {
        "budget_id": budget.id,
        "monthly_limit": float(budget.monthly_limit),
        "amount_spent": float(spent),
        "remaining_amount": float(remaining),
        "percentage_used": round(percentage_used, 2),
        "is_over_budget": spent > budget.monthly_limit,
        "currency": "INR"
    }
