
import { Trash2, Wallet } from "lucide-react";

function BudgetCard({ budget, progress, onDelete }) {
    const limit = Number(budget.monthly_limit || 0);

    // Match the exact field names returned by the backend.
    const spent = Number(progress?.amount_spent ?? 0);
    const remaining = Number(
        progress?.remaining_amount ?? limit - spent
    );

    const percentage = Number(
        progress?.percentage_used ??
        (limit > 0 ? (spent / limit) * 100 : 0)
    );

    const safePercentage = Math.max(0, Math.min(percentage, 100));
    const exceeded = progress?.is_over_budget ?? spent > limit;

    const formatMoney = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(amount);

    return (
        <div className="budget-card">
            <div className="budget-card-header">
                <div className="budget-icon">
                    <Wallet size={21} />
                </div>

                <button
                    type="button"
                    className="budget-delete"
                    aria-label="Delete budget"
                    onClick={() => onDelete(budget.id)}
                >
                    <Trash2 size={17} />
                </button>
            </div>

            <h3>{budget.category?.name || "Category Budget"}</h3>

            <p className="budget-period">
                {new Date(
                    Number(budget.year),
                    Number(budget.month) - 1
                ).toLocaleString("en-IN", {
                    month: "long",
                    year: "numeric"
                })}
            </p>

            <div className="budget-amounts">
                <div>
                    <span>Spent</span>
                    <strong>{formatMoney(spent)}</strong>
                </div>

                <div>
                    <span>Budget Limit</span>
                    <strong>{formatMoney(limit)}</strong>
                </div>
            </div>

            <div className="budget-progress-track">
                <div
                    className={`budget-progress-fill ${
                        exceeded ? "over-budget" : ""
                    }`}
                    style={{ width: `${safePercentage}%` }}
                />
            </div>

            <div className="budget-footer">
                <span>{percentage.toFixed(1)}% used</span>

                <strong className={exceeded ? "over-budget-text" : ""}>
                    {exceeded
                        ? `Over by ${formatMoney(spent - limit)}`
                        : `${formatMoney(remaining)} remaining`}
                </strong>
            </div>
        </div>
    );
}

export default BudgetCard;
