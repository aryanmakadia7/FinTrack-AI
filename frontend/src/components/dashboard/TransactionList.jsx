
import { Trash2, ArrowDownLeft, ArrowUpRight } from "lucide-react";

function TransactionList({ transactions = [], onDelete }) {
    if (transactions.length === 0) {
        return (
            <div className="transaction-list-empty">
                <p>No transactions found.</p>
                <span>Add your first income or expense to get started.</span>
            </div>
        );
    }

    const formatAmount = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
        }).format(Number(amount));

    const formatDate = (date) =>
        new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });

    return (
        <div className="transaction-table-wrapper">
            <table className="transaction-table">
                <thead>
                    <tr>
                        <th>Transaction</th>
                        <th>Type</th>
                        <th>Payment</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    {transactions.map((transaction) => {
                        const isIncome =
                            transaction.transaction_type === "INCOME";

                        return (
                            <tr key={transaction.id}>
                                <td>
                                    <div className="transaction-name">
                                        <span className={
                                            `transaction-type-icon ${
                                                isIncome ? "income" : "expense"
                                            }`
                                        }>
                                            {isIncome
                                                ? <ArrowDownLeft size={18} />
                                                : <ArrowUpRight size={18} />
                                            }
                                        </span>

                                        <span>
                                            {transaction.description}
                                        </span>
                                    </div>
                                </td>

                                <td>{transaction.transaction_type}</td>
                                <td>{transaction.payment_method || "—"}</td>
                                <td>{formatDate(transaction.transaction_date)}</td>

                                <td className={isIncome ? "income-text" : "expense-text"}>
                                    {isIncome ? "+" : "-"}
                                    {formatAmount(transaction.amount)}
                                </td>

                                <td>
                                    <button
                                        className="delete-transaction"
                                        type="button"
                                        aria-label="Delete transaction"
                                        onClick={() => onDelete(transaction.id)}
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

export default TransactionList;
