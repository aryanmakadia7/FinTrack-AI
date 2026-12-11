
import "./Sidebar.css";

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
    LayoutDashboard,
    ArrowLeftRight,
    Wallet,
    Target,
    Repeat,
    CreditCard,
    ChartNoAxesCombined,
    Bell,
    Settings,
    LogOut,
    Landmark,
    FileText,
    BrainCircuit,
    Tags,
    Bot,
    X
} from "lucide-react";

const navigation = [
    {
        title: "OVERVIEW",
        items: [
            { name: "Dashboard", path: "/", icon: LayoutDashboard },
            { name: "Transactions", path: "/transactions", icon: ArrowLeftRight },
            { name: "Budgets", path: "/budgets", icon: Wallet },
            { name: "Savings Goals", path: "/goals", icon: Target },
            { name: "Categories", path: "/categories", icon: Tags },
            { name: "AI Assistant", path: "/assistant", icon: Bot },
        ]
    },
    {
        title: "MANAGEMENT",
        items: [
            { name: "Recurring Transactions", path: "/recurring", icon: Repeat },
            { name: "Subscriptions", path: "/subscriptions", icon: CreditCard },
            { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
            { name: "Notifications", path: "/notifications", icon: Bell },
            { name: "Reports", path: "/reports", icon: FileText },
            { name: "AI & ML Insights", path: "/ml-insights", icon: BrainCircuit }
        ]
    }
];

function Sidebar({
    mobileMenuOpen = false,
    onNavigate = () => {}
}) {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        onNavigate();
        navigate("/login", { replace: true });
    };

    const sidebarClass = mobileMenuOpen
        ? "sidebar mobile-open"
        : "sidebar";

    return (
        <aside className={sidebarClass}>
            <div className="sidebar-brand">
                <div className="brand-icon">
                    <Landmark size={23} />
                </div>

                <div>
                    <h2>FinTrack <span>AI</span></h2>
                    <p>PERSONAL FINANCE</p>
                </div>

                <button
                    type="button"
                    className="sidebar-close-button"
                    aria-label="Close navigation menu"
                    onClick={onNavigate}
                >
                    <X size={21} />
                </button>
            </div>

            <nav className="sidebar-navigation">
                {navigation.map((group) => (
                    <div className="nav-group" key={group.title}>
                        <p className="nav-heading">{group.title}</p>

                        {group.items.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.path === "/"}
                                    onClick={onNavigate}
                                    className={({ isActive }) =>
                                        `nav-link ${isActive ? "active" : ""}`
                                    }
                                >
                                    <Icon size={19} />
                                    <span>{item.name}</span>
                                </NavLink>
                            );
                        })}
                    </div>
                ))}
            </nav>

            <div className="sidebar-bottom">
                <NavLink
                    to="/settings"
                    onClick={onNavigate}
                    className={({ isActive }) =>
                        `nav-link ${isActive ? "active" : ""}`
                    }
                >
                    <Settings size={19} />
                    <span>Settings</span>
                </NavLink>

                <button
                    className="nav-link logout-button"
                    type="button"
                    onClick={handleLogout}
                >
                    <LogOut size={19} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;
