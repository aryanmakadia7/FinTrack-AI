
import { useCallback, useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import {
    Bell,
    UserCircle,
    Sun,
    Moon,
    Menu,
    X
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { getNotifications } from "../../services/notificationService";

import Sidebar from "./Sidebar";
import "./AppLayout.css";

function getSavedTheme() {
    try {
        return localStorage.getItem("fintrack_theme") === "dark"
            ? "dark"
            : "light";
    } catch {
        return "light";
    }
}

function AppLayout() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [unreadCount, setUnreadCount] = useState(0);
    const [theme, setTheme] = useState(getSavedTheme);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        document.documentElement.classList.toggle(
            "dark",
            theme === "dark"
        );

        try {
            localStorage.setItem("fintrack_theme", theme);
        } catch {
            // The theme still works for the current session.
        }
    }, [theme]);

    const fetchUnreadCount = useCallback(async () => {
        try {
            const data = await getNotifications();
            setUnreadCount(data.unread_count || 0);
        } catch (error) {
            console.error(
                "Unable to fetch notification count:",
                error
            );
        }
    }, []);

    useEffect(() => {
        const initialFetch = setTimeout(() => {
            fetchUnreadCount();
        }, 0);

        const handleFocus = () => fetchUnreadCount();

        const handleNotificationsUpdated = () => fetchUnreadCount();

        window.addEventListener("focus", handleFocus);
        window.addEventListener(
            "notifications-updated",
            handleNotificationsUpdated
        );

        const refreshInterval = setInterval(
            fetchUnreadCount,
            60000
        );

        return () => {
            clearTimeout(initialFetch);
            window.removeEventListener("focus", handleFocus);
            window.removeEventListener(
                "notifications-updated",
                handleNotificationsUpdated
            );
            clearInterval(refreshInterval);
        };
    }, [fetchUnreadCount]);

    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setMobileMenuOpen(false);
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
        };
    }, []);

    const handleNotifications = () => {
        setMobileMenuOpen(false);
        navigate("/notifications");
    };

    const handleProfile = () => {
        setMobileMenuOpen(false);
        navigate("/settings");
    };

    const toggleTheme = () => {
        setTheme((current) =>
            current === "light" ? "dark" : "light"
        );
    };

    return (
        <div className="app-layout">
            <Sidebar
                mobileMenuOpen={mobileMenuOpen}
                onNavigate={() => setMobileMenuOpen(false)}
            />

            {mobileMenuOpen && (
                <button
                    type="button"
                    className="sidebar-backdrop"
                    aria-label="Close navigation menu"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            <div className="main-section">
                <header className="topbar">
                    <div className="topbar-left">
                        <button
                            className="mobile-menu-button"
                            type="button"
                            aria-label={
                                mobileMenuOpen
                                    ? "Close navigation menu"
                                    : "Open navigation menu"
                            }
                            onClick={() =>
                                setMobileMenuOpen((open) => !open)
                            }
                        >
                            {mobileMenuOpen ? (
                                <X size={22} />
                            ) : (
                                <Menu size={22} />
                            )}
                        </button>

                        <div>
                            <h3>
                                Welcome back, {user?.full_name || "User"}!
                            </h3>
                            <p>Manage your money smarter.</p>
                        </div>
                    </div>

                    <div className="topbar-actions">
                        <button
                            className="topbar-icon theme-toggle-button"
                            type="button"
                            aria-label={
                                theme === "dark"
                                    ? "Switch to light mode"
                                    : "Switch to dark mode"
                            }
                            title={
                                theme === "dark"
                                    ? "Switch to light mode"
                                    : "Switch to dark mode"
                            }
                            onClick={toggleTheme}
                        >
                            {theme === "dark" ? (
                                <Sun size={20} />
                            ) : (
                                <Moon size={20} />
                            )}
                        </button>

                        <button
                            className="topbar-icon notification-bell-button"
                            type="button"
                            aria-label={`Notifications, ${unreadCount} unread`}
                            title={`${unreadCount} unread notifications`}
                            onClick={handleNotifications}
                        >
                            <Bell size={20} />

                            {unreadCount > 0 && (
                                <span className="notification-badge">
                                    {unreadCount > 99
                                        ? "99+"
                                        : unreadCount}
                                </span>
                            )}
                        </button>

                        <button
                            className="profile-icon"
                            type="button"
                            title={user?.email || "Profile"}
                            aria-label="Open profile settings"
                            onClick={handleProfile}
                        >
                            <UserCircle size={28} />
                        </button>
                    </div>
                </header>

                <main className="main-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AppLayout;
