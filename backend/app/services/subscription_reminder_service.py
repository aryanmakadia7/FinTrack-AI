
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from backend.app.models import (
    Subscription,
    Notification
)

from backend.app.services.notification_service import (
    create_notification
)


TIMEZONE = ZoneInfo("Asia/Kolkata")


def create_subscription_reminders(
    db: Session,
    days_ahead: int = 3
):
    """
    Create notifications for subscription payments
    due within the specified number of days.
    """

    if not isinstance(days_ahead, int) or isinstance(days_ahead, bool):
        raise ValueError("days_ahead must be an integer.")

    if days_ahead < 0:
        raise ValueError("days_ahead cannot be negative.")

    now = datetime.now(TIMEZONE)
    reminder_end = now + timedelta(days=days_ahead)

    created_count = 0

    try:
        subscriptions = (
            db.query(Subscription)
            .filter(
                Subscription.is_active.is_(True),
                Subscription.next_billing_date >= now,
                Subscription.next_billing_date <= reminder_end
            )
            .order_by(Subscription.id)
            .all()
        )

        for subscription in subscriptions:

            billing_date = subscription.next_billing_date.date()
            billing_date_text = billing_date.isoformat()

            # Check whether a reminder already exists for
            # this subscription and billing date.
            already_exists = (
                db.query(Notification.id)
                .filter(
                    Notification.user_id == subscription.user_id,
                    Notification.notification_type == "SUBSCRIPTION_REMINDER",
                    Notification.message.like(
                        f"%Subscription ID: {subscription.id}%"
                    ),
                    Notification.message.like(
                        f"%Billing date: {billing_date_text}%"
                    )
                )
                .first()
            )

            if already_exists:
                continue

            days_remaining = (
                billing_date - now.date()
            ).days

            message = (
                f"{subscription.name} payment of "
                f"₹{subscription.amount:.2f} is due on "
                f"{billing_date_text}. "
                f"Days remaining: {days_remaining}. "
                f"Subscription ID: {subscription.id}. "
                f"Billing date: {billing_date_text}"
            )

            create_notification(
                db=db,
                user_id=subscription.user_id,
                title="Upcoming subscription payment",
                message=message,
                notification_type="SUBSCRIPTION_REMINDER"
            )

            created_count += 1

        db.commit()

        return {
            "reminders_created": created_count
        }

    except SQLAlchemyError:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise
