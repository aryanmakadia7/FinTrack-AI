
import { Target, Pencil, Trash2 } from "lucide-react";

function GoalCard({ goal, onEdit, onDelete }) {
    const target = Number(goal.target_amount || 0);
    const saved = Number(goal.current_amount || 0);

    const percentage = target > 0
        ? (saved / target) * 100
        : 0;

    const remaining = Math.max(target - saved, 0);

    const formatMoney = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(amount);

    const targetDate = goal.target_date
        ? new Date(goal.target_date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        })
        : "No target date";

    return (
        <div className="goal-card">
            <div className="goal-card-header">
                <div className="goal-icon">
                    <Target size={22} />
                </div>

                <div className="goal-actions">
                    <button
                        type="button"
                        aria-label="Edit goal"
                        onClick={() => onEdit(goal)}
                    >
                        <Pencil size={17} />
                    </button>

                    <button
                        type="button"
                        aria-label="Delete goal"
                        onClick={() => onDelete(goal.id)}
                    >
                        <Trash2 size={17} />
                    </button>
                </div>
            </div>

            <h3>{goal.name}</h3>
            <p className="goal-date">Target date: {targetDate}</p>

            <div className="goal-amounts">
                <div>
                    <span>Saved</span>
                    <strong>{formatMoney(saved)}</strong>
                </div>

                <div>
                    <span>Target</span>
                    <strong>{formatMoney(target)}</strong>
                </div>
            </div>

            <div className="goal-progress-track">
                <div
                    className="goal-progress-fill"
                    style={{
                        width: `${Math.min(percentage, 100)}%`
                    }}
                />
            </div>

            <div className="goal-footer">
                <span>{percentage.toFixed(1)}% completed</span>
                <strong>
                    {remaining === 0
                        ? "Goal achieved!"
                        : `${formatMoney(remaining)} remaining`}
                </strong>
            </div>
        </div>
    );
}

export default GoalCard;
