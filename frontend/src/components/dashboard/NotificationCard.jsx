
import { Bell, Check, Trash2 } from "lucide-react";

function NotificationCard({
    notification,
    onRead,
    onDelete,
    actionLoading = false
}) {
    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Asia/Kolkata"
        });
    };

    return (
        <div
            className={`notification-card ${
                notification.is_read ? "read" : "unread"
            }`}
        >
            <div className="notification-icon">
                <Bell size={20} />
            </div>

            <div className="notification-content">
                <div className="notification-title-row">
                    <h3>{notification.title}</h3>

                    {!notification.is_read && (
                        <span className="unread-indicator">
                            New
                        </span>
                    )}
                </div>

                <p>{notification.message}</p>

                <span className="notification-type">
                    {notification.notification_type
                        ?.replaceAll("_", " ") || "GENERAL"}
                </span>

                <small>
                    {formatDate(notification.created_at)}
                </small>
            </div>

            <div className="notification-actions">
                {!notification.is_read && (
                    <button
                        type="button"
                        title="Mark as read"
                        aria-label="Mark notification as read"
                        disabled={actionLoading}
                        onClick={() => onRead(notification.id)}
                    >
                        <Check size={17} />
                    </button>
                )}

                <button
                    type="button"
                    className="notification-delete"
                    title="Delete notification"
                    aria-label="Delete notification"
                    disabled={actionLoading}
                    onClick={() => onDelete(notification.id)}
                >
                    <Trash2 size={17} />
                </button>
            </div>
        </div>
    );
}

export default NotificationCard;
