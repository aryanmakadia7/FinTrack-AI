
import {
    ArrowDownLeft,
    ArrowUpRight
} from "lucide-react";

import "./RecentTransactions.css";

function RecentTransactions({ transactions = [] }) {
    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "Asia/Kolkata"
        });
    };

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(Number(amount) || 0);

    if (!Array.isArray(transactions) || transactions.length === 0) {
        return (
            <div className="recent-empty">
                <p>No transactions available yet.</p>
            </div>
        );
    }

    return (
        <div className="recent-transactions">
            <div className="recent-list">
                {transactions.map((transaction) => {
                    const isIncome =
                        String(transaction.transaction_type).toUpperCase() === "INCOME";

                    return (
                        <div
                            className="recent-transaction-item"
                            key={transaction.id}
                        >
                            <div
                                className={`recent-transaction-icon ${
                                    isIncome ? "income" : "expense"
                                }`}
                            >
                                {isIncome ? (
                                    <ArrowDownLeft size={20} />
                                ) : (
                                    <ArrowUpRight size={20} />
                                )}
                            </div>

                            <div className="recent-transaction-info">
                                <strong>
                                    {transaction.description || "Untitled transaction"}
                                </strong>

                                <span>
                                    {formatDate(transaction.transaction_date)}
                                </span>
                            </div>

                            <strong
                                className={
                                    isIncome ? "income-amount" : "expense-amount"
                                }
                            >
                                {isIncome ? "+" : "-"}
                                {formatCurrency(transaction.amount)}
                            </strong>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default RecentTransactions;
