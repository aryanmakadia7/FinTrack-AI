
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from decimal import Decimal

from sqlalchemy.orm import Session
from sqlalchemy import func
from sqlalchemy.exc import SQLAlchemyError

from backend.app.models import (
    Budget,
    Transaction,
    Notification
)

from backend.app.services.notification_service import (
    create_notification
)


TIMEZONE = ZoneInfo("Asia/Kolkata")


def check_budget_alerts(db: Session, user_id: int):
    """
    Check monthly budgets and create notifications when
    spending reaches 80% or exceeds 100% of the limit.
    """

    if not isinstance(user_id, int) or user_id <= 0:
        raise ValueError("Invalid user ID.")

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

    day_start = datetime(
        now.year,
        now.month,
        now.day,
        tzinfo=TIMEZONE
    )

    next_day = day_start + timedelta(days=1)

    alerts_created = 0

    try:
        budgets = (
            db.query(Budget)
            .filter(
                Budget.user_id == user_id,
                Budget.month == now.month,
                Budget.year == now.year
            )
            .order_by(Budget.id)
            .all()
        )

        for budget in budgets:

            spent = (
                db.query(
                    func.coalesce(
                        func.sum(Transaction.amount),
                        0
                    )
                )
                .filter(
                    Transaction.user_id == user_id,
                    Transaction.category_id == budget.category_id,
                    Transaction.transaction_type == "EXPENSE",
                    Transaction.transaction_date >= month_start,
                    Transaction.transaction_date < next_month
                )
                .scalar()
            )

            spent = Decimal(str(spent))
            limit = Decimal(str(budget.monthly_limit))

            if limit <= 0:
                continue

            percentage = (
                spent / limit
            ) * Decimal("100")

            if percentage >= Decimal("100"):

                title = "Budget limit exceeded"

                message = (
                    f"You have spent ₹{spent:.2f} "
                    f"against your budget of ₹{limit:.2f}. "
                    f"Budget ID: {budget.id}"
                )

                alert_type = "BUDGET_EXCEEDED"

            elif percentage >= Decimal("80"):

                title = "Budget limit warning"

                message = (
                    f"You have used {percentage:.1f}% "
                    f"of your monthly budget. "
                    f"Budget ID: {budget.id}"
                )

                alert_type = "BUDGET_WARNING"

            else:
                continue

            # Prevent duplicate notifications for the same
            # budget, alert type and calendar day.
            already_exists = (
                db.query(Notification.id)
                .filter(
                    Notification.user_id == user_id,
                    Notification.notification_type == alert_type,
                    Notification.title == title,
                    Notification.message.like(
                        f"%Budget ID: {budget.id}%"
                    ),
                    Notification.created_at >= day_start,
                    Notification.created_at < next_day
                )
                .first()
            )

            if already_exists:
                continue

            create_notification(
                db=db,
                user_id=user_id,
                title=title,
                message=message,
                notification_type=alert_type
            )

            alerts_created += 1

        db.commit()

        return {
            "alerts_created": alerts_created
        }

    except SQLAlchemyError:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise
