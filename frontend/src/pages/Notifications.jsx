
import { useCallback, useEffect, useState } from "react";
import { Bell, CheckCheck, RefreshCw } from "lucide-react";

import NotificationCard from "../components/dashboard/NotificationCard";

import {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
} from "../services/notificationService";

import "./Notifications.css";

function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = useCallback(async (isRefresh = false) => {
        try {
            setError("");

            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const data = await getNotifications();

            setNotifications(data.notifications || []);
            setUnreadCount(data.unread_count || 0);
        } catch (err) {
            console.error("Unable to load notifications:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to load notifications. Please try again."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    // Load notifications when the page opens.
    useEffect(() => {
        const initialLoad = setTimeout(() => {
            fetchNotifications();
        }, 0);

        return () => {
            clearTimeout(initialLoad);
        };
    }, [fetchNotifications]);

    // Automatically refresh every 60 seconds and when
    // the user returns to this browser tab.
    useEffect(() => {
        const refreshNotifications = () => {
            if (
                !document.hidden &&
                !loading &&
                !refreshing &&
                !actionLoading
            ) {
                fetchNotifications(true);
            }
        };

        const intervalId = setInterval(
            refreshNotifications,
            60000
        );

        window.addEventListener("focus", refreshNotifications);

        return () => {
            clearInterval(intervalId);
            window.removeEventListener("focus", refreshNotifications);
        };
    }, [
        fetchNotifications,
        loading,
        refreshing,
        actionLoading
    ]);

    const notifyLayout = () => {
        window.dispatchEvent(
            new Event("notifications-updated")
        );
    };

    const handleMarkAsRead = async (id) => {
        if (actionLoading) return;

        const notification = notifications.find(
            (item) => item.id === id
        );

        if (!notification || notification.is_read) return;

        try {
            setActionLoading(true);
            setError("");

            await markNotificationAsRead(id);

            setNotifications((previous) =>
                previous.map((item) =>
                    item.id === id
                        ? { ...item, is_read: true }
                        : item
                )
            );

            setUnreadCount((previous) =>
                Math.max(0, previous - 1)
            );

            notifyLayout();
        } catch (err) {
            console.error(
                "Unable to mark notification as read:",
                err
            );

            setError(
                err.response?.data?.detail ||
                "Unable to mark notification as read."
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handleMarkAllAsRead = async () => {
        if (actionLoading || unreadCount === 0) return;

        try {
            setActionLoading(true);
            setError("");

            await markAllNotificationsAsRead();

            setNotifications((previous) =>
                previous.map((item) => ({
                    ...item,
                    is_read: true
                }))
            );

            setUnreadCount(0);
            notifyLayout();
        } catch (err) {
            console.error(
                "Unable to mark all notifications as read:",
                err
            );

            setError(
                err.response?.data?.detail ||
                "Unable to mark all notifications as read."
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (actionLoading) return;

        const notification = notifications.find(
            (item) => item.id === id
        );

        if (!notification) return;

        try {
            setActionLoading(true);
            setError("");

            await deleteNotification(id);

            setNotifications((previous) =>
                previous.filter((item) => item.id !== id)
            );

            if (!notification.is_read) {
                setUnreadCount((previous) =>
                    Math.max(0, previous - 1)
                );
            }

            notifyLayout();
        } catch (err) {
            console.error(
                "Unable to delete notification:",
                err
            );

            setError(
                err.response?.data?.detail ||
                "Unable to delete notification."
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handleRefresh = () => {
        if (!refreshing && !actionLoading && !loading) {
            fetchNotifications(true);
        }
    };

    return (
        <div className="notifications-page">
            <div className="notifications-header">
                <div>
                    <h1>Notifications</h1>
                    <p>
                        Stay updated with your financial activity.
                    </p>
                </div>

                <div className="notifications-header-actions">
                    <button
                        type="button"
                        className="notification-refresh-button"
                        onClick={handleRefresh}
                        disabled={loading || refreshing || actionLoading}
                        title="Refresh notifications"
                    >
                        <RefreshCw
                            size={17}
                            className={
                                refreshing ? "refresh-spinning" : ""
                            }
                        />

                        {refreshing ? "Refreshing..." : "Refresh"}
                    </button>

                    <button
                        type="button"
                        className="mark-all-read-button"
                        onClick={handleMarkAllAsRead}
                        disabled={unreadCount === 0 || actionLoading}
                    >
                        <CheckCheck size={17} />

                        {actionLoading
                            ? "Please wait..."
                            : "Mark all as read"}
                    </button>
                </div>
            </div>

            <div className="notifications-summary">
                <div className="notifications-summary-icon">
                    <Bell size={22} />
                </div>

                <div>
                    <h3>
                        {notifications.length} Total Notifications
                    </h3>

                    <p>
                        {unreadCount} unread notification
                        {unreadCount === 1 ? "" : "s"}
                    </p>
                </div>
            </div>

            {error && (
                <div className="notifications-error" role="alert">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="notifications-loading">
                    Loading notifications...
                </div>
            ) : notifications.length === 0 ? (
                <div className="notifications-empty">
                    <Bell size={42} />
                    <h3>No notifications yet</h3>
                    <p>
                        Your budget alerts and financial updates will
                        appear here.
                    </p>
                </div>
            ) : (
                <div className="notifications-list">
                    {notifications.map((notification) => (
                        <NotificationCard
                            key={notification.id}
                            notification={notification}
                            onRead={handleMarkAsRead}
                            onDelete={handleDelete}
                            actionLoading={actionLoading}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default Notifications;
