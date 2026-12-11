
from datetime import datetime
from decimal import Decimal
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.models import Transaction, User
from backend.app.api.auth import get_current_user

from backend.app.services.ml_service import (
    predict_category,
    predict_expenses,
    check_transaction_anomaly
)


router = APIRouter(
    prefix="/ml",
    tags=["Machine Learning"]
)

TIMEZONE = ZoneInfo("Asia/Kolkata")


# -----------------------------------------
# REQUEST MODELS
# -----------------------------------------

class CategoryPredictionRequest(BaseModel):
    description: str = Field(
        min_length=2,
        max_length=255
    )


class AnomalyDetectionRequest(BaseModel):
    amount: Decimal = Field(
        gt=0,
        max_digits=14,
        decimal_places=2
    )


# -----------------------------------------
# 1. EXPENSE CATEGORY PREDICTION
# -----------------------------------------

@router.post("/predict-category")
def predict_expense_category(
    request: CategoryPredictionRequest,
    current_user: User = Depends(get_current_user)
):
    try:
        result = predict_category(
            request.description.strip()
        )

        return {
            "description": request.description.strip(),
            "predicted_category": result["predicted_category"],
            "confidence_percentage": result["confidence_percentage"],
            "needs_user_confirmation": result["needs_user_confirmation"],
            "currency": "INR"
        }

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to predict expense category."
        )


# -----------------------------------------
# 2. NEXT MONTH EXPENSE PREDICTION
# -----------------------------------------

@router.get("/predict-next-month")
def predict_next_month_expense(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    now = datetime.now(TIMEZONE)

    # Calculate the beginning of the latest
    # 12 calendar-month period, including this month.
    start_year = now.year
    start_month = now.month - 11

    while start_month <= 0:
        start_month += 12
        start_year -= 1

    start_date = datetime(
        start_year,
        start_month,
        1,
        tzinfo=TIMEZONE
    )

    # Fetch only this user's expense transactions
    # from the latest 12 calendar months.
    transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.transaction_type == "EXPENSE",
        Transaction.transaction_date >= start_date,
        Transaction.transaction_date <= now
    ).order_by(
        Transaction.transaction_date.asc()
    ).all()

    # Calculate total expenses for each month.
    monthly_totals = {}

    for transaction in transactions:
        transaction_date = transaction.transaction_date

        month_key = (
            transaction_date.year,
            transaction_date.month
        )

        monthly_totals[month_key] = (
            monthly_totals.get(
                month_key,
                Decimal("0")
            ) + transaction.amount
        )

    # Build all 12 calendar months, including months
    # without transactions (treated as zero spending).
    monthly_expenses = []

    year = start_year
    month = start_month

    for _ in range(12):
        month_key = (year, month)

        total = monthly_totals.get(
            month_key,
            Decimal("0")
        )

        monthly_expenses.append(float(total))

        month += 1

        if month > 12:
            month = 1
            year += 1

    # Require at least six months with actual
    # expense transactions.
    months_with_data = len(monthly_totals)

    if months_with_data < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "At least 6 months of expense history "
                "within the latest 12 months is required "
                "for prediction."
            )
        )

    try:
        result = predict_expenses(monthly_expenses)

        next_month = now.month + 1
        next_year = now.year

        if next_month > 12:
            next_month = 1
            next_year += 1

        return {
            "prediction_for": f"{next_year}-{next_month:02d}",
            "predicted_expense": result["predicted_expense"],
            "currency": "INR",
            "based_on_months": months_with_data,
            "historical_monthly_expenses": monthly_expenses
        }

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to predict next month's expenses."
        )


# -----------------------------------------
# 3. TRANSACTION ANOMALY DETECTION
# -----------------------------------------

@router.post("/detect-anomaly")
def detect_transaction_anomaly(
    request: AnomalyDetectionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Fetch the latest 100 expense transactions
    # belonging to the authenticated user.
    historical_transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.transaction_type == "EXPENSE"
    ).order_by(
        Transaction.transaction_date.desc()
    ).limit(100).all()

    historical_amounts = [
        float(transaction.amount)
        for transaction in historical_transactions
    ]

    if len(historical_amounts) < 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "At least 10 previous expense transactions "
                "are required for anomaly detection."
            )
        )

    try:
        result = check_transaction_anomaly(
            historical_amounts,
            float(request.amount)
        )

        return {
            "message": "Transaction analysis completed.",
            "transaction_amount": float(request.amount),
            "currency": "INR",
            "is_anomaly": result["is_anomaly"],
            "status": result["status"]
        }

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to detect transaction anomaly."
        )
