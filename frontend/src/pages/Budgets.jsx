
import { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";

import {
    getBudgets,
    getBudgetProgress,
    deleteBudget
} from "../services/budgetService";

import BudgetForm from "../components/dashboard/BudgetForm";
import BudgetCard from "../components/dashboard/BudgetCard";

import "./Budgets.css";

function Budgets() {
    const [budgets, setBudgets] = useState([]);
    const [progressData, setProgressData] = useState({});
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadBudgets = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getBudgets();

            const budgetList = Array.isArray(data)
                ? data
                : data.budgets || [];

            setBudgets(budgetList);

            const results = await Promise.all(
                budgetList.map(async (budget) => {
                    try {
                        const progress = await getBudgetProgress(budget.id);
                        return [budget.id, progress];
                    } catch {
                        return [budget.id, null];
                    }
                })
            );

            setProgressData(Object.fromEntries(results));
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load budgets. Please log in and try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const initialLoad = setTimeout(() => {
            loadBudgets();
        }, 0);

        return () => {
            clearTimeout(initialLoad);
        };
    }, [loadBudgets]);

    const handleDelete = async (budgetId) => {
        if (!window.confirm("Are you sure you want to delete this budget?")) {
            return;
        }

        try {
            await deleteBudget(budgetId);
            await loadBudgets();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to delete this budget."
            );
        }
    };

    const handleFormSuccess = async () => {
        setShowForm(false);
        await loadBudgets();
    };

    return (
        <div className="page-content budgets-page">
            <div className="budgets-header">
                <div>
                    <h1 className="page-title">Budgets</h1>
                    <p className="page-subtitle">
                        Set spending limits and keep your expenses under control.
                    </p>
                </div>

                <button
                    className="budget-add-button"
                    type="button"
                    onClick={() => setShowForm(!showForm)}
                >
                    <Plus size={18} />
                    Create Budget
                </button>
            </div>

            {showForm && (
                <div className="dashboard-panel">
                    <BudgetForm
                        onSuccess={handleFormSuccess}
                        onCancel={() => setShowForm(false)}
                    />
                </div>
            )}

            {error && <div className="form-error">{error}</div>}

            <div className="budgets-toolbar">
                <h3>Your Monthly Budgets</h3>

                <button
                    className="refresh-button"
                    type="button"
                    onClick={loadBudgets}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {loading ? (
                <div className="dashboard-panel budget-empty">
                    Loading budgets...
                </div>
            ) : budgets.length === 0 ? (
                <div className="dashboard-panel budget-empty">
                    <h3>No budgets created yet</h3>
                    <p>
                        Create your first monthly budget to start tracking
                        your spending.
                    </p>
                </div>
            ) : (
                <div className="budget-grid">
                    {budgets.map((budget) => (
                        <BudgetCard
                            key={budget.id}
                            budget={budget}
                            progress={progressData[budget.id]}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default Budgets;
