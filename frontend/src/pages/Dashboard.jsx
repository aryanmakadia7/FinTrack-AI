
import { useEffect, useState } from "react";
import {
    ArrowRight,
    Receipt,
    Wallet,
    TrendingUp,
    TrendingDown,
    PiggyBank
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import FinancialCharts from "../components/dashboard/FinancialCharts";
import SummaryCard from "../components/dashboard/SummaryCard";
import RecentTransactions from "../components/dashboard/RecentTransactions";
import QuickActions from "../components/dashboard/QuickActions";

import { getDashboardSummary } from "../services/dashboardService";

import "./Dashboard.css";

function Dashboard() {
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        let isMounted = true;

        const loadDashboard = async () => {
            try {
                const data = await getDashboardSummary();

                if (isMounted) {
                    setSummary(data);
                    setError("");
                }
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.response?.data?.detail ||
                        "Unable to load dashboard."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadDashboard();

        return () => {
            isMounted = false;
        };
    }, []);

    if (loading) {
        return (
            <div className="page-content dashboard-page">
                <h2>Loading your dashboard...</h2>
                <p>Please wait while we fetch your financial data.</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="page-content dashboard-page">
                <h1 className="page-title">Dashboard</h1>

                <div className="dashboard-error">
                    <p>{error}</p>

                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    const balance = Number(summary?.overall?.balance ?? 0);
    const monthlyIncome = Number(summary?.monthly?.income ?? 0);
    const monthlyExpenses = Number(summary?.monthly?.expenses ?? 0);
    const recentTransactions = Array.isArray(summary?.recent_transactions)
        ? summary.recent_transactions
        : [];

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(Number(amount) || 0);

    return (
        <div className="page-content dashboard-page">
            <div className="dashboard-welcome">
                <div>
                    <h1 className="page-title">Dashboard</h1>
                    <p className="page-subtitle">
                        Here's an overview of your financial activity.
                    </p>
                </div>
            </div>

            <div className="dashboard-summary-grid">
                <SummaryCard
                    title="Total Balance"
                    amount={formatCurrency(balance)}
                    icon={Wallet}
                    color="blue"
                    description="Your current balance"
                />

                <SummaryCard
                    title="Monthly Income"
                    amount={formatCurrency(monthlyIncome)}
                    icon={TrendingUp}
                    color="green"
                    description="Income this month"
                />

                <SummaryCard
                    title="Monthly Expenses"
                    amount={formatCurrency(monthlyExpenses)}
                    icon={TrendingDown}
                    color="red"
                    description="Expenses this month"
                />

                <SummaryCard
                    title="Monthly Savings"
                    amount={formatCurrency(monthlyIncome - monthlyExpenses)}
                    icon={PiggyBank}
                    color="purple"
                    description="Income minus expenses"
                />
            </div>

            <FinancialCharts />

            <QuickActions />

            <div className="dashboard-panel recent-panel">
                <div className="panel-heading">
                    <div>
                        <h3>Recent Transactions</h3>
                        <p>Your latest financial activities</p>
                    </div>

                    <button
                        className="view-all-button"
                        type="button"
                        onClick={() => navigate("/transactions")}
                    >
                        View All <ArrowRight size={16} />
                    </button>
                </div>

                {recentTransactions.length > 0 ? (
                    <RecentTransactions
                        transactions={recentTransactions}
                    />
                ) : (
                    <div className="transaction-empty">
                        <Receipt size={35} />

                        <h4>No transactions yet</h4>

                        <p>
                            Your recent income and expenses will appear here
                            after you add transactions.
                        </p>

                        <button
                            type="button"
                            onClick={() => navigate("/transactions")}
                        >
                            Add Your First Transaction
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
