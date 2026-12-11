
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from decimal import Decimal

from backend.app.core.database import get_db
from backend.app.models import Subscription, User
from backend.app.api.auth import get_current_user


router = APIRouter(
    prefix="/subscriptions",
    tags=["Subscriptions"]
)


# ----------------------------------------
# REQUEST MODELS
# ----------------------------------------

class SubscriptionCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    amount: Decimal = Field(gt=0)
    billing_cycle: str
    start_date: datetime
    next_billing_date: datetime
    category: Optional[str] = None
    payment_method: str = "UPI"


class SubscriptionUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    amount: Optional[Decimal] = Field(default=None, gt=0)
    billing_cycle: Optional[str] = None
    next_billing_date: Optional[datetime] = None
    category: Optional[str] = None
    payment_method: Optional[str] = None
    is_active: Optional[bool] = None


# ----------------------------------------
# CREATE SUBSCRIPTION
# ----------------------------------------

@router.post("/")
def create_subscription(
    data: SubscriptionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    billing_cycle = data.billing_cycle.strip().upper()

    if billing_cycle not in ["WEEKLY", "MONTHLY", "QUARTERLY", "YEARLY"]:
        raise HTTPException(
            status_code=400,
            detail="Billing cycle must be WEEKLY, MONTHLY, QUARTERLY or YEARLY"
        )

    if data.next_billing_date < data.start_date:
        raise HTTPException(
            status_code=400,
            detail="Next billing date cannot be earlier than start date"
        )

    new_subscription = Subscription(
        user_id=current_user.id,
        name=data.name.strip(),
        amount=data.amount,
        billing_cycle=billing_cycle,
        start_date=data.start_date,
        next_billing_date=data.next_billing_date,
        category=data.category,
        payment_method=data.payment_method.strip(),
        is_active=True
    )

    try:
        db.add(new_subscription)
        db.commit()
        db.refresh(new_subscription)

        return {
            "message": "Subscription created successfully!",
            "subscription": {
                "id": new_subscription.id,
                "name": new_subscription.name,
                "amount": new_subscription.amount,
                "billing_cycle": new_subscription.billing_cycle,
                "start_date": new_subscription.start_date,
                "next_billing_date": new_subscription.next_billing_date,
                "category": new_subscription.category,
                "payment_method": new_subscription.payment_method,
                "is_active": new_subscription.is_active
            }
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not create subscription"
        )


# ----------------------------------------
# GET ALL USER SUBSCRIPTIONS
# ----------------------------------------

@router.get("/")
def get_subscriptions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    subscriptions = db.query(Subscription).filter(
        Subscription.user_id == current_user.id
    ).order_by(
        Subscription.next_billing_date.asc()
    ).all()

    total_monthly_cost = Decimal("0.00")

    for subscription in subscriptions:
        if subscription.is_active:
            if subscription.billing_cycle == "WEEKLY":
                monthly_cost = subscription.amount * Decimal("52") / Decimal("12")
            elif subscription.billing_cycle == "MONTHLY":
                monthly_cost = subscription.amount
            elif subscription.billing_cycle == "QUARTERLY":
                monthly_cost = subscription.amount / Decimal("3")
            else:
                monthly_cost = subscription.amount / Decimal("12")

            total_monthly_cost += monthly_cost

    return {
        "total_subscriptions": len(subscriptions),
        "estimated_monthly_cost": round(total_monthly_cost, 2),
        "currency": "INR",
        "subscriptions": [
            {
                "id": subscription.id,
                "name": subscription.name,
                "amount": subscription.amount,
                "billing_cycle": subscription.billing_cycle,
                "start_date": subscription.start_date,
                "next_billing_date": subscription.next_billing_date,
                "category": subscription.category,
                "payment_method": subscription.payment_method,
                "is_active": subscription.is_active
            }
            for subscription in subscriptions
        ]
    }


# ----------------------------------------
# UPDATE SUBSCRIPTION
# ----------------------------------------

@router.patch("/{subscription_id}")
def update_subscription(
    subscription_id: int,
    data: SubscriptionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    subscription = db.query(Subscription).filter(
        Subscription.id == subscription_id,
        Subscription.user_id == current_user.id
    ).first()

    if not subscription:
        raise HTTPException(
            status_code=404,
            detail="Subscription not found"
        )

    update_data = data.dict(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No update information provided"
        )

    if "name" in update_data:
        if update_data["name"] is None or not update_data["name"].strip():
            raise HTTPException(
                status_code=400,
                detail="Subscription name cannot be empty"
            )
        update_data["name"] = update_data["name"].strip()

    if "billing_cycle" in update_data:
        if update_data["billing_cycle"] is None:
            raise HTTPException(
                status_code=400,
                detail="Billing cycle cannot be empty"
            )

        update_data["billing_cycle"] = update_data["billing_cycle"].strip().upper()

        if update_data["billing_cycle"] not in [
            "WEEKLY", "MONTHLY", "QUARTERLY", "YEARLY"
        ]:
            raise HTTPException(
                status_code=400,
                detail="Invalid billing cycle"
            )

    new_start_date = subscription.start_date
    new_next_date = update_data.get(
        "next_billing_date",
        subscription.next_billing_date
    )

    if new_next_date is not None and new_next_date < new_start_date:
        raise HTTPException(
            status_code=400,
            detail="Next billing date cannot be earlier than start date"
        )

    try:
        for field, value in update_data.items():
            setattr(subscription, field, value)

        db.commit()
        db.refresh(subscription)

        return {
            "message": "Subscription updated successfully!",
            "id": subscription.id,
            "name": subscription.name,
            "amount": subscription.amount,
            "billing_cycle": subscription.billing_cycle,
            "next_billing_date": subscription.next_billing_date,
            "is_active": subscription.is_active
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not update subscription"
        )


# ----------------------------------------
# DELETE SUBSCRIPTION
# ----------------------------------------

@router.delete("/{subscription_id}")
def delete_subscription(
    subscription_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    subscription = db.query(Subscription).filter(
        Subscription.id == subscription_id,
        Subscription.user_id == current_user.id
    ).first()

    if not subscription:
        raise HTTPException(
            status_code=404,
            detail="Subscription not found"
        )

    try:
        db.delete(subscription)
        db.commit()

        return {
            "message": "Subscription deleted successfully!"
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not delete subscription"
        )


# ----------------------------------------
# UPCOMING SUBSCRIPTION PAYMENTS
# ----------------------------------------

@router.get("/upcoming")
def get_upcoming_subscriptions(
    days: int = 30,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    from datetime import datetime, timedelta
    from zoneinfo import ZoneInfo

    if days < 1 or days > 365:
        raise HTTPException(
            status_code=400,
            detail="Days must be between 1 and 365"
        )

    now = datetime.now(ZoneInfo("Asia/Kolkata"))
    end_date = now + timedelta(days=days)

    subscriptions = db.query(Subscription).filter(
        Subscription.user_id == current_user.id,
        Subscription.is_active == True,
        Subscription.next_billing_date >= now,
        Subscription.next_billing_date <= end_date
    ).order_by(
        Subscription.next_billing_date.asc()
    ).all()

    return {
        "days_ahead": days,
        "upcoming_count": len(subscriptions),
        "currency": "INR",
        "upcoming_subscriptions": [
            {
                "id": subscription.id,
                "name": subscription.name,
                "amount": subscription.amount,
                "billing_cycle": subscription.billing_cycle,
                "next_billing_date": subscription.next_billing_date,
                "payment_method": subscription.payment_method
            }
            for subscription in subscriptions
        ]
    }
