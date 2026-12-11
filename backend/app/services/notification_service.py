
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from backend.app.models import Notification


def create_notification(
    db: Session,
    user_id: int,
    title: str,
    message: str,
    notification_type: str = "GENERAL"
):
    if user_id <= 0:
        raise ValueError("Invalid user ID.")

    title = title.strip()
    message = message.strip()
    notification_type = notification_type.strip().upper()

    if not title:
        raise ValueError("Notification title cannot be empty.")

    if len(title) > 150:
        raise ValueError("Notification title cannot exceed 150 characters.")

    if not message:
        raise ValueError("Notification message cannot be empty.")

    if not notification_type:
        raise ValueError("Notification type cannot be empty.")

    if len(notification_type) > 50:
        raise ValueError("Notification type cannot exceed 50 characters.")

    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        notification_type=notification_type,
        is_read=False
    )

    try:
        db.add(notification)
        db.flush()

        return notification

    except SQLAlchemyError:
        db.rollback()
        raise
