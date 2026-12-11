
from datetime import date, datetime, time, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from backend.app.core.database import get_db
from backend.app.models import Transaction, User
from backend.app.api.auth import get_current_user


router = APIRouter(
    prefix="/reports",
    tags=["Financial Reports"]
)

TIMEZONE = ZoneInfo("Asia/Kolkata")


@router.get("/summary")
def get_financial_report(
    start_date: date = Query(...),
    end_date: date = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if start_date > end_date:
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date"
        )

    start_datetime = datetime.combine(
        start_date,
        time.min,
        tzinfo=TIMEZONE
    )

    end_datetime = datetime.combine(
        end_date + timedelta(days=1),
        time.min,
        tzinfo=TIMEZONE
    )

    transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.transaction_date >= start_datetime,
        Transaction.transaction_date < end_datetime
    )

    income = transactions.filter(
        Transaction.transaction_type == "INCOME"
    ).with_entities(
        func.coalesce(func.sum(Transaction.amount), 0)
    ).scalar()

    expenses = transactions.filter(
        Transaction.transaction_type == "EXPENSE"
    ).with_entities(
        func.coalesce(func.sum(Transaction.amount), 0)
    ).scalar()

    net_savings = income - expenses

    savings_rate = (
        float(net_savings / income * 100)
        if income > 0 else 0
    )

    days = (end_date - start_date).days + 1
    months = max(days / 30.44, 1 / 30.44)

    average_monthly_expenses = expenses / Decimal(str(months))

    return {
        "period": {
            "start_date": start_date,
            "end_date": end_date,
            "days": days
        },
        "currency": "INR",
        "total_income": income,
        "total_expenses": expenses,
        "net_savings": net_savings,
        "savings_rate_percentage": round(savings_rate, 2),
        "average_monthly_expenses": round(
            average_monthly_expenses, 2
        )
    }
