
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from backend.app.core.database import get_db
from backend.app.models import Notification, User
from backend.app.api.auth import get_current_user


router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)


@router.get("/")
def get_notifications(
    unread_only: bool = False,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        base_query = db.query(Notification).filter(
            Notification.user_id == current_user.id
        )

        # Count all notifications belonging to the user.
        total_notifications = base_query.count()

        # Count unread notifications independently of the filter.
        unread_count = base_query.filter(
            Notification.is_read.is_(False)
        ).count()

        query = base_query

        if unread_only:
            query = query.filter(
                Notification.is_read.is_(False)
            )

        filtered_total = query.count()

        notifications = query.order_by(
            Notification.created_at.desc(),
            Notification.id.desc()
        ).offset(
            (page - 1) * page_size
        ).limit(page_size).all()

        return {
            "total": total_notifications,
            "filtered_total": filtered_total,
            "unread_count": unread_count,
            "page": page,
            "page_size": page_size,
            "total_pages": (
                (filtered_total + page_size - 1) // page_size
            ),
            "notifications": [
                {
                    "id": item.id,
                    "title": item.title,
                    "message": item.message,
                    "notification_type": item.notification_type,
                    "is_read": item.is_read,
                    "created_at": item.created_at
                }
                for item in notifications
            ]
        }

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve notifications."
        )


@router.patch("/{notification_id}/read")
def mark_notification_read(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        notification = db.query(Notification).filter(
            Notification.id == notification_id,
            Notification.user_id == current_user.id
        ).first()

        if not notification:
            raise HTTPException(
                status_code=404,
                detail="Notification not found."
            )

        if not notification.is_read:
            notification.is_read = True
            db.commit()

        return {
            "message": "Notification marked as read."
        }

    except HTTPException:
        raise

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update notification."
        )


@router.patch("/mark-all-read")
def mark_all_notifications_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        updated_count = db.query(Notification).filter(
            Notification.user_id == current_user.id,
            Notification.is_read.is_(False)
        ).update(
            {Notification.is_read: True},
            synchronize_session=False
        )

        db.commit()

        return {
            "message": "All notifications marked as read.",
            "updated_count": updated_count
        }

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update notifications."
        )


@router.delete("/{notification_id}")
def delete_notification(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        notification = db.query(Notification).filter(
            Notification.id == notification_id,
            Notification.user_id == current_user.id
        ).first()

        if not notification:
            raise HTTPException(
                status_code=404,
                detail="Notification not found."
            )

        db.delete(notification)
        db.commit()

        return {
            "message": "Notification deleted successfully."
        }

    except HTTPException:
        raise

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to delete notification."
        )
