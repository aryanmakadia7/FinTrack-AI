
import {
    LayoutDashboard,
    ArrowLeftRight,
    PieChart,
    TrendingUp,
    Sparkles,
    Target,
    CalendarClock,
    Bot,
    FileText,
    Bell,
    Settings,
    ShieldCheck,
} from "lucide-react";

const NAV_ITEMS = [
    { id: "dashboard", label: "Overview", icon: LayoutDashboard },
    { id: "transactions", label: "Transactions", icon: ArrowLeftRight },
    { id: "budgets", label: "Budgets", icon: PieChart },
    { id: "analytics", label: "Analytics", icon: TrendingUp },
    { id: "insights", label: "AI Insights", icon: Sparkles },
    { id: "goals", label: "Savings Goals", icon: Target },
    { id: "recurring", label: "Recurring Payments", icon: CalendarClock },
    { id: "assistant", label: "AI Assistant", icon: Bot },
    { id: "reports", label: "Reports", icon: FileText },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "settings", label: "Settings", icon: Settings },
];

const Sidebar = ({ activeTab, setActiveTab }) => {
    return (
        <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 min-h-screen border-r border-slate-800">

            {/* Brand Header */}
            <div className="p-5 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center space-x-2.5">
                    <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm">
                        ₹
                    </div>

                    <div>
                        <h1 className="text-white font-bold text-lg leading-tight">
                            FinTrack AI
                        </h1>
                        <p className="text-xs text-slate-400">
                            Intelligent Wealth Engine
                        </p>
                    </div>
                </div>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveTab(item.id)}
                            aria-current={isActive ? "page" : undefined}
                            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                isActive
                                    ? "bg-blue-600 text-white shadow-sm"
                                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                            }`}
                        >
                            <Icon size={18} />
                            <span>{item.label}</span>
                        </button>
                    );
                })}
            </nav>

            {/* Security & Region Footer */}
            <div className="p-4 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
                <div className="flex items-center space-x-1.5">
                    <ShieldCheck
                        size={14}
                        className="text-emerald-400"
                    />
                    <span>en-IN (IST)</span>
                </div>

                <span className="bg-slate-800 px-2 py-0.5 rounded text-[11px] font-mono text-slate-300">
                    ₹ Default
                </span>
            </div>
        </aside>
    );
};

export default Sidebar;
