
import { CreditCard, CalendarDays, Trash2, Pause, Play } from "lucide-react";

function SubscriptionCard({ subscription, onToggle, onDelete }) {
    const formatDate = (date) => {
        if (!date) return "Not specified";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "Asia/Kolkata"
        });
    };

    return (
        <div className="subscription-card">
            <div className="subscription-card-header">
                <div className="subscription-icon">
                    <CreditCard size={22} />
                </div>

                <span className={subscription.is_active ? "subscription-active" : "subscription-paused"}>
                    {subscription.is_active ? "Active" : "Paused"}
                </span>
            </div>

            <h3>{subscription.name}</h3>

            <p className="subscription-amount">
                ₹{Number(subscription.amount).toLocaleString("en-IN")}
            </p>

            <div className="subscription-details">
                <p>
                    <strong>Billing:</strong> {subscription.billing_cycle}
                </p>

                <p>
                    <strong>Category:</strong> {subscription.category || "Other"}
                </p>

                <p>
                    <CalendarDays size={15} />
                    <strong> Next Payment:</strong>{" "}
                    {formatDate(subscription.next_billing_date)}
                </p>
            </div>

            <div className="subscription-actions">
                <button
                    type="button"
                    onClick={() => onToggle(subscription)}
                >
                    {subscription.is_active ? <Pause size={16} /> : <Play size={16} />}
                    {subscription.is_active ? "Pause" : "Resume"}
                </button>

                <button
                    type="button"
                    className="subscription-delete"
                    onClick={() => onDelete(subscription.id)}
                >
                    <Trash2 size={16} />
                    Delete
                </button>
            </div>
        </div>
    );
}

export default SubscriptionCard;
