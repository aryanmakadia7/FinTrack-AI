
import { useState } from "react";
import { createSubscription } from "../../services/subscriptionService";

function SubscriptionForm({ onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        name: "",
        amount: "",
        billing_cycle: "MONTHLY",
        start_date: "",
        next_billing_date: "",
        category: "Entertainment",
        payment_method: "UPI"
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (formData.next_billing_date < formData.start_date) {
            setError("Next billing date cannot be before the start date.");
            return;
        }

        try {
            setLoading(true);

            await createSubscription({
                ...formData,
                amount: Number(formData.amount),
                start_date: formData.start_date,
                next_billing_date: formData.next_billing_date
            });

            onSuccess();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to create subscription."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="subscription-form" onSubmit={handleSubmit}>
            <h2>Add New Subscription</h2>

            {error && <p className="subscription-error">{error}</p>}

            <label>Subscription Name</label>
            <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Netflix"
                required
            />

            <label>Amount (₹)</label>
            <input
                type="number"
                name="amount"
                min="0.01"
                step="0.01"
                value={formData.amount}
                onChange={handleChange}
                placeholder="Enter amount"
                required
            />

            <label>Billing Cycle</label>
            <select
                name="billing_cycle"
                value={formData.billing_cycle}
                onChange={handleChange}
            >
                <option value="WEEKLY">Weekly</option>
                <option value="MONTHLY">Monthly</option>
                <option value="QUARTERLY">Quarterly</option>
                <option value="YEARLY">Yearly</option>
            </select>

            <label>Start Date</label>
            <input
                type="date"
                name="start_date"
                value={formData.start_date}
                onChange={handleChange}
                required
            />

            <label>Next Billing Date</label>
            <input
                type="date"
                name="next_billing_date"
                min={formData.start_date || undefined}
                value={formData.next_billing_date}
                onChange={handleChange}
                required
            />

            <label>Category</label>
            <select
                name="category"
                value={formData.category}
                onChange={handleChange}
            >
                <option value="Entertainment">Entertainment</option>
                <option value="Education">Education</option>
                <option value="Utilities">Utilities</option>
                <option value="Shopping">Shopping</option>
                <option value="Health">Health</option>
                <option value="Other">Other</option>
            </select>

            <label>Payment Method</label>
            <select
                name="payment_method"
                value={formData.payment_method}
                onChange={handleChange}
            >
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CASH">Cash</option>
                <option value="OTHER">Other</option>
            </select>

            <div className="subscription-form-actions">
                <button type="submit" disabled={loading}>
                    {loading ? "Saving..." : "Save Subscription"}
                </button>

                <button type="button" onClick={onCancel}>
                    Cancel
                </button>
            </div>
        </form>
    );
}

export default SubscriptionForm;
