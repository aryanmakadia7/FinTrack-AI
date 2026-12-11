
import { useNavigate } from "react-router-dom";

import {
    PlusCircle,
    Wallet,
    Target,
    Repeat,
    BarChart3
} from "lucide-react";

import "./QuickActions.css";

const actions = [
    {
        title: "Transactions",
        description: "Manage your income and expenses",
        icon: PlusCircle,
        path: "/transactions"
    },
    {
        title: "Budgets",
        description: "Track your monthly spending limits",
        icon: Wallet,
        path: "/budgets"
    },
    {
        title: "Savings Goals",
        description: "Track your financial goals",
        icon: Target,
        path: "/goals"
    },
    {
        title: "Recurring",
        description: "Manage regular transactions",
        icon: Repeat,
        path: "/recurring"
    },
    {
        title: "Analytics",
        description: "View your financial reports",
        icon: BarChart3,
        path: "/analytics"
    }
];

function QuickActions() {
    const navigate = useNavigate();

    return (
        <section className="quick-actions">
            <h3>Quick Access</h3>

            <div className="quick-actions-grid">
                {actions.map((action) => {
                    const Icon = action.icon;

                    return (
                        <button
                            type="button"
                            className="quick-action-card"
                            key={action.path}
                            onClick={() => navigate(action.path)}
                            aria-label={`Open ${action.title}`}
                        >
                            <Icon size={23} />

                            <div>
                                <strong>{action.title}</strong>
                                <p>{action.description}</p>
                            </div>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}

export default QuickActions;
