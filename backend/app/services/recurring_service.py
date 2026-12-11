
import calendar

from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from sqlalchemy.orm import Session

from backend.app.models import (
    RecurringTransaction,
    Transaction
)


TIMEZONE = ZoneInfo("Asia/Kolkata")


def add_frequency(date_value: datetime, frequency: str) -> datetime:
    """
    Calculate the next occurrence of a recurring transaction.
    """

    frequency = frequency.strip().upper()

    if frequency == "DAILY":
        return date_value + timedelta(days=1)

    if frequency == "WEEKLY":
        return date_value + timedelta(weeks=1)

    if frequency == "MONTHLY":
        year = date_value.year
        month = date_value.month + 1

        if month > 12:
            month = 1
            year += 1

        day = min(
            date_value.day,
            calendar.monthrange(year, month)[1]
        )

        return date_value.replace(
            year=year,
            month=month,
            day=day
        )

    if frequency == "YEARLY":
        year = date_value.year + 1

        day = min(
            date_value.day,
            calendar.monthrange(year, date_value.month)[1]
        )

        return date_value.replace(
            year=year,
            day=day
        )

    raise ValueError(
        f"Unsupported recurring frequency: {frequency}"
    )


def process_due_recurring_transactions(db: Session):
    """
    Process all due recurring transactions.

    Each generated transaction and its updated next due date
    are committed together.
    """

    now = datetime.now(TIMEZONE)

    created_count = 0

    try:
        due_records = (
            db.query(RecurringTransaction)
            .filter(
                RecurringTransaction.is_active.is_(True),
                RecurringTransaction.next_due_date <= now
            )
            .order_by(RecurringTransaction.id)
            .with_for_update(skip_locked=True)
            .all()
        )

        for record in due_records:

            while (
                record.is_active
                and record.next_due_date <= now
            ):

                due_date = record.next_due_date

                # Stop if the recurring transaction has passed
                # its configured end date.
                if (
                    record.end_date is not None
                    and due_date > record.end_date
                ):
                    record.is_active = False
                    break

                transaction = Transaction(
                    user_id=record.user_id,
                    category_id=record.category_id,
                    amount=record.amount,
                    transaction_type=record.transaction_type,
                    description=record.description,
                    payment_method=record.payment_method,
                    transaction_date=due_date,
                    is_recurring=True,
                    user_confirmed=False
                )

                db.add(transaction)

                created_count += 1

                # Calculate the next occurrence.
                next_date = add_frequency(
                    due_date,
                    record.frequency
                )

                # Deactivate when no further occurrence is allowed.
                if (
                    record.end_date is not None
                    and next_date > record.end_date
                ):
                    record.is_active = False

                else:
                    record.next_due_date = next_date

        # Save generated transactions and updated recurring records.
        db.commit()

    except Exception:
        db.rollback()
        raise

    return {
        "processed_transactions": created_count
    }
