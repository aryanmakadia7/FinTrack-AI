
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from decimal import Decimal

from backend.app.core.database import get_db
from backend.app.models import RecurringTransaction, Category, User
from backend.app.api.auth import get_current_user


router = APIRouter(
    prefix="/recurring",
    tags=["Recurring Transactions"]
)


# ----------------------------------------
# REQUEST MODELS
# ----------------------------------------

class RecurringTransactionCreate(BaseModel):
    category_id: Optional[int] = None
    amount: Decimal = Field(gt=0)
    transaction_type: str
    description: str = Field(min_length=1, max_length=255)
    payment_method: str = "UPI"
    frequency: str
    next_due_date: datetime
    end_date: Optional[datetime] = None


class RecurringTransactionStatusUpdate(BaseModel):
    is_active: bool


# ----------------------------------------
# CREATE RECURRING TRANSACTION
# ----------------------------------------

@router.post("/")
def create_recurring_transaction(
    data: RecurringTransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    transaction_type = data.transaction_type.strip().upper()
    frequency = data.frequency.strip().upper()

    if transaction_type not in ["INCOME", "EXPENSE"]:
        raise HTTPException(
            status_code=400,
            detail="Transaction type must be INCOME or EXPENSE"
        )

    if frequency not in ["DAILY", "WEEKLY", "MONTHLY", "YEARLY"]:
        raise HTTPException(
            status_code=400,
            detail="Frequency must be DAILY, WEEKLY, MONTHLY or YEARLY"
        )

    if data.end_date and data.end_date < data.next_due_date:
        raise HTTPException(
            status_code=400,
            detail="End date cannot be earlier than next due date"
        )

    if data.category_id is not None:
        category = db.query(Category).filter(
            Category.id == data.category_id,
            Category.type == transaction_type,
            (
                (Category.user_id == None) |
                (Category.user_id == current_user.id)
            )
        ).first()

        if not category:
            raise HTTPException(
                status_code=404,
                detail="Category not found or does not match transaction type"
            )

    new_recurring = RecurringTransaction(
        user_id=current_user.id,
        category_id=data.category_id,
        amount=data.amount,
        transaction_type=transaction_type,
        description=data.description.strip(),
        payment_method=data.payment_method.strip(),
        frequency=frequency,
        next_due_date=data.next_due_date,
        end_date=data.end_date,
        is_active=True
    )

    try:
        db.add(new_recurring)
        db.commit()
        db.refresh(new_recurring)

        return {
            "message": "Recurring transaction created successfully!",
            "recurring_transaction": {
                "id": new_recurring.id,
                "amount": new_recurring.amount,
                "transaction_type": new_recurring.transaction_type,
                "description": new_recurring.description,
                "frequency": new_recurring.frequency,
                "next_due_date": new_recurring.next_due_date,
                "end_date": new_recurring.end_date,
                "is_active": new_recurring.is_active
            }
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not create recurring transaction"
        )


# ----------------------------------------
# GET USER RECURRING TRANSACTIONS
# ----------------------------------------

@router.get("/")
def get_recurring_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    records = db.query(RecurringTransaction).filter(
        RecurringTransaction.user_id == current_user.id
    ).order_by(
        RecurringTransaction.next_due_date.asc()
    ).all()

    return {
        "total_recurring_transactions": len(records),
        "recurring_transactions": [
            {
                "id": record.id,
                "category_id": record.category_id,
                "amount": record.amount,
                "transaction_type": record.transaction_type,
                "description": record.description,
                "payment_method": record.payment_method,
                "frequency": record.frequency,
                "next_due_date": record.next_due_date,
                "end_date": record.end_date,
                "is_active": record.is_active
            }
            for record in records
        ]
    }


# ----------------------------------------
# PAUSE OR RESUME RECURRING TRANSACTION
# ----------------------------------------

@router.patch("/{recurring_id}/status")
def update_recurring_status(
    recurring_id: int,
    data: RecurringTransactionStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    record = db.query(RecurringTransaction).filter(
        RecurringTransaction.id == recurring_id,
        RecurringTransaction.user_id == current_user.id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Recurring transaction not found"
        )

    record.is_active = data.is_active

    try:
        db.commit()
        db.refresh(record)

        return {
            "message": "Recurring transaction status updated!",
            "id": record.id,
            "is_active": record.is_active
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not update recurring transaction"
        )


# ----------------------------------------
# DELETE RECURRING TRANSACTION
# ----------------------------------------

@router.delete("/{recurring_id}")
def delete_recurring_transaction(
    recurring_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    record = db.query(RecurringTransaction).filter(
        RecurringTransaction.id == recurring_id,
        RecurringTransaction.user_id == current_user.id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Recurring transaction not found"
        )

    try:
        db.delete(record)
        db.commit()

        return {
            "message": "Recurring transaction deleted successfully!"
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not delete recurring transaction"
        )
