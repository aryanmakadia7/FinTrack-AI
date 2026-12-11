
import { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";

import {
    getTransactions,
    deleteTransaction,
} from "../services/transactionService";

import TransactionForm from "../components/dashboard/TransactionForm";
import TransactionList from "../components/dashboard/TransactionList";
import TransactionImport from "../components/dashboard/TransactionImport";
import TransactionExport from "../components/dashboard/TransactionExport";

import "./Transactions.css";
import "../components/dashboard/TransactionFiles.css";

function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);

    const loadTransactions = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getTransactions(page, 20);

            setTransactions(data.transactions || []);
            setTotalPages(data.total_pages || 0);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load transactions. Please log in and try again."
            );
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        const initialLoad = setTimeout(() => {
            loadTransactions();
        }, 0);

        return () => {
            clearTimeout(initialLoad);
        };
    }, [loadTransactions]);

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (!confirmed) return;

        try {
            await deleteTransaction(id);

            // If the current page becomes empty after deletion,
            // move back one page when possible.
            if (transactions.length === 1 && page > 1) {
                setPage((current) => current - 1);
            } else {
                await loadTransactions();
            }
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to delete this transaction."
            );
        }
    };

    const handleFormSuccess = async () => {
        setShowForm(false);

        if (page !== 1) {
            setPage(1);
        } else {
            await loadTransactions();
        }
    };

    const handleImportSuccess = async () => {
        if (page !== 1) {
            setPage(1);
        } else {
            await loadTransactions();
        }
    };

    return (
        <div className="page-content transactions-page">
            <div className="transactions-header">
                <div>
                    <h1 className="page-title">Transactions</h1>
                    <p className="page-subtitle">
                        Track and manage all your income and expenses.
                    </p>
                </div>

                <button
                    className="add-transaction-button"
                    type="button"
                    onClick={() => setShowForm(!showForm)}
                >
                    <Plus size={18} />
                    Add Transaction
                </button>
            </div>

            {showForm && (
                <div className="dashboard-panel">
                    <TransactionForm
                        onSuccess={handleFormSuccess}
                        onCancel={() => setShowForm(false)}
                    />
                </div>
            )}

            <div className="transaction-file-grid">
                <TransactionImport
                    onSuccess={handleImportSuccess}
                />

                <TransactionExport />
            </div>

            <div className="dashboard-panel transactions-panel">
                <div className="transactions-toolbar">
                    <div>
                        <h3>All Transactions</h3>
                        <p>Your financial activity</p>
                    </div>

                    <button
                        className="refresh-button"
                        type="button"
                        onClick={loadTransactions}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {error && (
                    <div className="form-error">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="transactions-message">
                        Loading transactions...
                    </div>
                ) : (
                    <TransactionList
                        transactions={transactions}
                        onDelete={handleDelete}
                    />
                )}

                <div className="pagination-controls">
                    <button
                        type="button"
                        disabled={page <= 1 || loading}
                        onClick={() =>
                            setPage((current) => current - 1)
                        }
                    >
                        Previous
                    </button>

                    <span>
                        Page {page} of {Math.max(totalPages, 1)}
                    </span>

                    <button
                        type="button"
                        disabled={
                            page >= totalPages ||
                            loading ||
                            totalPages === 0
                        }
                        onClick={() =>
                            setPage((current) => current + 1)
                        }
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Transactions;
