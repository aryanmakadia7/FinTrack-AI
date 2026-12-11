
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from backend.app.core.database import get_db
from backend.app.models import Transaction, Category, User
from backend.app.api.auth import get_current_user


router = APIRouter(
    prefix="/analytics",
    tags=["Financial Analytics"]
)

TIMEZONE = ZoneInfo("Asia/Kolkata")


def get_date_range(start_date: date, end_date: date):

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

    return start_datetime, end_datetime


# ----------------------------------------
# CATEGORY-WISE EXPENSES
# ----------------------------------------

@router.get("/category-expenses")
def get_category_expenses(
    start_date: date = Query(...),
    end_date: date = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    start_datetime, end_datetime = get_date_range(
        start_date, end_date
    )

    results = db.query(
        Transaction.category_id,
        Category.name,
        func.sum(Transaction.amount).label("total")
    ).outerjoin(
        Category,
        Transaction.category_id == Category.id
    ).filter(
        Transaction.user_id == current_user.id,
        Transaction.transaction_type == "EXPENSE",
        Transaction.transaction_date >= start_datetime,
        Transaction.transaction_date < end_datetime
    ).group_by(
        Transaction.category_id,
        Category.name
    ).order_by(
        func.sum(Transaction.amount).desc()
    ).all()

    total_expenses = sum(
        (row.total for row in results),
        start=0
    )

    return {
        "currency": "INR",
        "total_expenses": total_expenses,
        "categories": [
            {
                "category_id": row.category_id,
                "category_name": row.name or "Uncategorized",
                "amount": row.total,
                "percentage": round(
                    float(row.total / total_expenses * 100),
                    2
                ) if total_expenses > 0 else 0
            }
            for row in results
        ]
    }


# ----------------------------------------
# INCOME VS EXPENSES
# ----------------------------------------

@router.get("/income-expenses")
def get_income_expense_comparison(
    start_date: date = Query(...),
    end_date: date = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    start_datetime, end_datetime = get_date_range(
        start_date, end_date
    )

    results = db.query(
        Transaction.transaction_type,
        func.sum(Transaction.amount).label("total")
    ).filter(
        Transaction.user_id == current_user.id,
        Transaction.transaction_date >= start_datetime,
        Transaction.transaction_date < end_datetime
    ).group_by(
        Transaction.transaction_type
    ).all()

    totals = {
        "INCOME": 0,
        "EXPENSE": 0
    }

    for row in results:
        totals[row.transaction_type] = row.total

    return {
        "currency": "INR",
        "income": totals["INCOME"],
        "expenses": totals["EXPENSE"],
        "net_savings": totals["INCOME"] - totals["EXPENSE"]
    }

# ----------------------------------------
# MONTHLY INCOME AND EXPENSE TRENDS
# ----------------------------------------

@router.get("/monthly-trends")
def get_monthly_trends(
    year: int = Query(..., ge=2020, le=2100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    monthly_data = []

    for month in range(1, 13):

        start_datetime = datetime(
            year, month, 1, 0, 0, 0,
            tzinfo=TIMEZONE
        )

        if month == 12:
            end_datetime = datetime(
                year + 1, 1, 1, 0, 0, 0,
                tzinfo=TIMEZONE
            )
        else:
            end_datetime = datetime(
                year, month + 1, 1, 0, 0, 0,
                tzinfo=TIMEZONE
            )

        results = db.query(
            Transaction.transaction_type,
            func.coalesce(func.sum(Transaction.amount), 0)
        ).filter(
            Transaction.user_id == current_user.id,
            Transaction.transaction_date >= start_datetime,
            Transaction.transaction_date < end_datetime
        ).group_by(
            Transaction.transaction_type
        ).all()

        income = 0
        expenses = 0

        for transaction_type, total in results:
            if transaction_type == "INCOME":
                income = total
            elif transaction_type == "EXPENSE":
                expenses = total

        monthly_data.append({
            "month": month,
            "month_name": start_datetime.strftime("%B"),
            "income": income,
            "expenses": expenses,
            "balance": income - expenses
        })

    return {
        "year": year,
        "currency": "INR",
        "monthly_trends": monthly_data
    }
