
from datetime import datetime
from decimal import Decimal
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from backend.app.core.database import get_db
from backend.app.models import Transaction, User, Category
from backend.app.api.auth import get_current_user


router = APIRouter(
    prefix="/insights",
    tags=["Financial Insights"]
)

TIMEZONE = ZoneInfo("Asia/Kolkata")


@router.get("/monthly")
def get_monthly_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    now = datetime.now(TIMEZONE)

    month_start = datetime(
        now.year,
        now.month,
        1,
        tzinfo=TIMEZONE
    )

    if now.month == 12:
        next_month = datetime(
            now.year + 1,
            1,
            1,
            tzinfo=TIMEZONE
        )
    else:
        next_month = datetime(
            now.year,
            now.month + 1,
            1,
            tzinfo=TIMEZONE
        )

    base_query = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.transaction_date >= month_start,
        Transaction.transaction_date < next_month
    )

    income = base_query.filter(
        Transaction.transaction_type == "INCOME"
    ).with_entities(
        func.coalesce(func.sum(Transaction.amount), 0)
    ).scalar()

    expenses = base_query.filter(
        Transaction.transaction_type == "EXPENSE"
    ).with_entities(
        func.coalesce(func.sum(Transaction.amount), 0)
    ).scalar()

    income = Decimal(str(income))
    expenses = Decimal(str(expenses))

    balance = income - expenses

    category_expenses = db.query(
        Category.name,
        func.sum(Transaction.amount).label("total")
    ).join(
        Transaction,
        Transaction.category_id == Category.id
    ).filter(
        Transaction.user_id == current_user.id,
        Transaction.transaction_type == "EXPENSE",
        Transaction.transaction_date >= month_start,
        Transaction.transaction_date < next_month
    ).group_by(
        Category.name
    ).order_by(
        func.sum(Transaction.amount).desc()
    ).all()

    highest_category = None

    if category_expenses:
        highest_category = {
            "category": category_expenses[0].name,
            "amount": float(category_expenses[0].total)
        }

    insights = []

    if expenses == 0:
        insights.append(
            "No expenses have been recorded this month."
        )
    elif income > 0 and expenses > income:
        insights.append(
            "Your expenses are higher than your income this month."
        )
    elif income > 0:
        savings_percentage = float(
            (balance / income) * 100
        )

        insights.append(
            f"Your current savings rate is "
            f"{savings_percentage:.2f}%."
        )

    if highest_category:
        insights.append(
            f"Your highest spending category is "
            f"{highest_category['category']}."
        )

    return {
        "month": now.strftime("%B"),
        "year": now.year,
        "currency": "INR",
        "total_income": float(income),
        "total_expenses": float(expenses),
        "remaining_balance": float(balance),
        "highest_spending_category": highest_category,
        "insights": insights
    }
