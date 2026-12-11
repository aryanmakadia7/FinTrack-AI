
import { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw, Target } from "lucide-react";

import {
    getGoals,
    deleteGoal,
    getGoalProgress
} from "../services/goalService";

import GoalForm from "../components/dashboard/GoalForm";
import GoalCard from "../components/dashboard/GoalCard";

import "./Goal.css";

function Goals() {
    const [goals, setGoals] = useState([]);
    const [progressData, setProgressData] = useState({});
    const [showForm, setShowForm] = useState(false);
    const [editingGoal, setEditingGoal] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadGoals = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getGoals();

            const goalList = Array.isArray(data)
                ? data
                : data.goals || [];

            setGoals(goalList);

            const results = await Promise.all(
                goalList.map(async (goal) => {
                    try {
                        const progress = await getGoalProgress(goal.id);
                        return [goal.id, progress];
                    } catch {
                        return [goal.id, null];
                    }
                })
            );

            setProgressData(Object.fromEntries(results));
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load savings goals. Please log in and try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const initialLoad = setTimeout(() => {
            loadGoals();
        }, 0);

        return () => {
            clearTimeout(initialLoad);
        };
    }, [loadGoals]);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this goal?")) {
            return;
        }

        try {
            await deleteGoal(id);
            await loadGoals();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to delete savings goal."
            );
        }
    };

    const handleSuccess = async () => {
        setShowForm(false);
        setEditingGoal(null);
        await loadGoals();
    };

    const handleEdit = (goal) => {
        setEditingGoal(goal);
        setShowForm(true);
    };

    return (
        <div className="page-content goals-page">
            <div className="goals-header">
                <div>
                    <h1 className="page-title">Savings Goals</h1>
                    <p className="page-subtitle">
                        Set targets and track your savings journey.
                    </p>
                </div>

                <button
                    className="goal-add-button"
                    type="button"
                    onClick={() => {
                        setEditingGoal(null);
                        setShowForm(!showForm);
                    }}
                >
                    <Plus size={18} />
                    Create Goal
                </button>
            </div>

            {showForm && (
                <div className="dashboard-panel">
                    <GoalForm
                        key={editingGoal?.id || "new-goal"}
                        goal={editingGoal}
                        onSuccess={handleSuccess}
                        onCancel={() => {
                            setShowForm(false);
                            setEditingGoal(null);
                        }}
                    />
                </div>
            )}

            {error && <div className="form-error">{error}</div>}

            <div className="goals-toolbar">
                <h3>Your Savings Goals</h3>

                <button
                    className="refresh-button"
                    type="button"
                    onClick={loadGoals}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {loading ? (
                <div className="dashboard-panel goal-empty">
                    Loading savings goals...
                </div>
            ) : goals.length === 0 ? (
                <div className="dashboard-panel goal-empty">
                    <Target size={35} />
                    <h3>No savings goals yet</h3>
                    <p>
                        Create your first savings goal to start tracking progress.
                    </p>
                </div>
            ) : (
                <div className="goal-grid">
                    {goals.map((goal) => (
                        <GoalCard
                            key={goal.id}
                            goal={goal}
                            progress={progressData[goal.id]}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default Goals;
