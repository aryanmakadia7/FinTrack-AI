
import { useCallback, useEffect, useState } from "react";

import {
    getRecurringTransactions,
    updateRecurringStatus,
    deleteRecurringTransaction,
} from "../services/recurringService";

import RecurringForm from "../components/dashboard/RecurringForm";
import RecurringCard from "../components/dashboard/RecurringCard";

import "./Recurring.css";

function Recurring() {
    const [items, setItems] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadItems = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getRecurringTransactions();

            setItems(
                Array.isArray(data)
                    ? data
                    : data.recurring_transactions || data.items || []
            );
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Could not load recurring transactions."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const initialLoad = setTimeout(() => {
            loadItems();
        }, 0);

        return () => {
            clearTimeout(initialLoad);
        };
    }, [loadItems]);

    const handleToggle = async (item) => {
        try {
            await updateRecurringStatus(item.id, !item.is_active);
            await loadItems();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Could not update recurring transaction."
            );
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this recurring transaction?")) {
            return;
        }

        try {
            await deleteRecurringTransaction(id);
            await loadItems();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Could not delete recurring transaction."
            );
        }
    };

    const handleFormSuccess = async () => {
        setShowForm(false);
        await loadItems();
    };

    return (
        <div className="recurring-page">
            <div className="recurring-page-header">
                <div>
                    <h1>Recurring Transactions</h1>
                    <p>
                        Manage your scheduled income and expenses.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowForm(true)}
                >
                    + Add Recurring
                </button>
            </div>

            {showForm && (
                <RecurringForm
                    onSuccess={handleFormSuccess}
                    onCancel={() => setShowForm(false)}
                />
            )}

            {error && <p className="form-error">{error}</p>}

            {loading ? (
                <p>Loading recurring transactions...</p>
            ) : items.length === 0 ? (
                <div className="empty-state">
                    <h3>No recurring transactions yet</h3>
                    <p>
                        Add rent, subscriptions, salary, or other regular payments.
                    </p>
                </div>
            ) : (
                <div className="recurring-grid">
                    {items.map((item) => (
                        <RecurringCard
                            key={item.id}
                            item={item}
                            onToggle={handleToggle}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default Recurring;
