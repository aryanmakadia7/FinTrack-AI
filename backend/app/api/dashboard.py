
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime
from zoneinfo import ZoneInfo

from backend.app.core.database import get_db
from backend.app.models import Transaction, User
from backend.app.api.auth import get_current_user


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)

TIMEZONE = ZoneInfo("Asia/Kolkata")


@router.get("/summary")
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Get the current date and time in Indian timezone
    now = datetime.now(TIMEZONE)

    # Calculate the beginning of the current month
    month_start = now.replace(
        day=1,
        hour=0,
        minute=0,
        second=0,
        microsecond=0
    )

    # Calculate the beginning of the next month
    if now.month == 12:
        next_month = month_start.replace(
            year=now.year + 1,
            month=1
        )
    else:
        next_month = month_start.replace(
            month=now.month + 1
        )

    # Base query: only transactions belonging to logged-in user
    user_transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id
    )

    # Calculate total income
    total_income = user_transactions.filter(
        Transaction.transaction_type == "INCOME"
    ).with_entities(
        func.coalesce(func.sum(Transaction.amount), 0)
    ).scalar()

    # Calculate total expenses
    total_expenses = user_transactions.filter(
        Transaction.transaction_type == "EXPENSE"
    ).with_entities(
        func.coalesce(func.sum(Transaction.amount), 0)
    ).scalar()

    # Calculate current month's income
    monthly_income = user_transactions.filter(
        Transaction.transaction_type == "INCOME",
        Transaction.transaction_date >= month_start,
        Transaction.transaction_date < next_month
    ).with_entities(
        func.coalesce(func.sum(Transaction.amount), 0)
    ).scalar()

    # Calculate current month's expenses
    monthly_expenses = user_transactions.filter(
        Transaction.transaction_type == "EXPENSE",
        Transaction.transaction_date >= month_start,
        Transaction.transaction_date < next_month
    ).with_entities(
        func.coalesce(func.sum(Transaction.amount), 0)
    ).scalar()

    # Calculate overall balance
    balance = total_income - total_expenses

    # Calculate current month's balance
    monthly_balance = monthly_income - monthly_expenses

    # Get the five most recent transactions
    recent_transactions = user_transactions.order_by(
        Transaction.transaction_date.desc()
    ).limit(5).all()

    return {
        "message": "Dashboard summary retrieved successfully",

        "user": {
            "id": current_user.id,
            "full_name": current_user.full_name,
            "currency": current_user.currency_preference
        },

        "currency": "INR",

        "overall": {
            "total_income": total_income,
            "total_expenses": total_expenses,
            "balance": balance
        },

        "monthly": {
            "month": now.month,
            "year": now.year,
            "income": monthly_income,
            "expenses": monthly_expenses,
            "balance": monthly_balance
        },

        "recent_transactions": [
            {
                "id": transaction.id,
                "amount": transaction.amount,
                "transaction_type": transaction.transaction_type,
                "description": transaction.description,
                "category_id": transaction.category_id,
                "payment_method": transaction.payment_method,
                "transaction_date": transaction.transaction_date
            }
            for transaction in recent_transactions
        ]
    }
