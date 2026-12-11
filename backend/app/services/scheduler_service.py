
import logging

from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy.orm import Session

from backend.app.core.database import SessionLocal
from backend.app.models import User

from backend.app.services.recurring_service import (
    process_due_recurring_transactions
)

from backend.app.services.budget_alert_service import (
    check_budget_alerts
)

from backend.app.services.subscription_reminder_service import (
    create_subscription_reminders
)


logger = logging.getLogger(__name__)


scheduler = BackgroundScheduler(
    timezone="Asia/Kolkata",
    job_defaults={
        "coalesce": True,
        "max_instances": 1,
        "misfire_grace_time": 60
    }
)


def run_recurring_transactions():
    db: Session = SessionLocal()

    try:
        result = process_due_recurring_transactions(db)

        logger.info(
            "Recurring transactions processed: %s",
            result["processed_transactions"]
        )

    except Exception:
        db.rollback()
        logger.exception(
            "Recurring transaction processing failed."
        )

    finally:
        db.close()


def run_budget_alerts():
    db: Session = SessionLocal()

    try:
        users = db.query(User.id).filter(
            User.is_active.is_(True)
        ).all()

        total_alerts = 0
        failed_users = 0

        for (user_id,) in users:
            try:
                result = check_budget_alerts(db, user_id)

                total_alerts += result["alerts_created"]

            except Exception:
                db.rollback()
                failed_users += 1

                logger.exception(
                    "Budget alert processing failed for user ID: %s",
                    user_id
                )

        logger.info(
            "Budget alert processing completed. "
            "Alerts created: %s, Failed users: %s",
            total_alerts,
            failed_users
        )

    except Exception:
        db.rollback()
        logger.exception(
            "Unable to retrieve users for budget alerts."
        )

    finally:
        db.close()


def run_subscription_reminders():
    db: Session = SessionLocal()

    try:
        result = create_subscription_reminders(db)

        logger.info(
            "Subscription reminders created: %s",
            result["reminders_created"]
        )

    except Exception:
        db.rollback()
        logger.exception(
            "Subscription reminder processing failed."
        )

    finally:
        db.close()


def start_scheduler():
    if scheduler.running:
        logger.info("FinTrack AI scheduler is already running.")
        return

    scheduler.add_job(
        run_recurring_transactions,
        trigger="interval",
        minutes=1,
        id="recurring_transactions",
        replace_existing=True,
        max_instances=1,
        coalesce=True,
        misfire_grace_time=60
    )

    scheduler.add_job(
        run_budget_alerts,
        trigger="interval",
        minutes=30,
        id="budget_alerts",
        replace_existing=True,
        max_instances=1,
        coalesce=True,
        misfire_grace_time=300
    )

    scheduler.add_job(
        run_subscription_reminders,
        trigger="interval",
        hours=6,
        id="subscription_reminders",
        replace_existing=True,
        max_instances=1,
        coalesce=True,
        misfire_grace_time=600
    )

    scheduler.start()

    logger.info(
        "FinTrack AI scheduler started successfully."
    )


def stop_scheduler():
    if scheduler.running:
        scheduler.shutdown(wait=False)

        logger.info(
            "FinTrack AI scheduler stopped."
        )
