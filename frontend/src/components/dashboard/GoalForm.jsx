
import { useState } from "react";
import { createGoal, updateGoal } from "../../services/goalService";

function GoalForm({ goal, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        name: goal?.name || "",
        target_amount: goal?.target_amount || "",
        current_amount: goal?.current_amount ?? 0,
        target_date: goal?.target_date
            ? goal.target_date.slice(0, 10)
            : ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (Number(formData.target_amount) <= 0) {
            setError("Target amount must be greater than zero.");
            return;
        }

        if (Number(formData.current_amount) < 0) {
            setError("Current savings cannot be negative.");
            return;
        }

        if (
            Number(formData.current_amount) >
            Number(formData.target_amount)
        ) {
            setError("Current savings cannot exceed the target.");
            return;
        }

        setLoading(true);

        try {
            const payload = {
                name: formData.name.trim(),
                target_amount: Number(formData.target_amount),
                current_amount: Number(formData.current_amount),
                target_date: formData.target_date || null
            };

            if (goal?.id) {
                await updateGoal(goal.id, payload);
            } else {
                await createGoal(payload);
            }

            onSuccess?.();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                err.response?.data?.message ||
                "Unable to save savings goal."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="goal-form" onSubmit={handleSubmit}>
            <h3>{goal ? "Edit Savings Goal" : "Create Savings Goal"}</h3>

            {error && <div className="form-error">{error}</div>}

            <label>
                Goal Name
                <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Buy a new laptop"
                    required
                />
            </label>

            <label>
                Target Amount (₹)
                <input
                    type="number"
                    name="target_amount"
                    min="0.01"
                    step="0.01"
                    value={formData.target_amount}
                    onChange={handleChange}
                    required
                />
            </label>

            <label>
                Current Savings (₹)
                <input
                    type="number"
                    name="current_amount"
                    min="0"
                    step="0.01"
                    value={formData.current_amount}
                    onChange={handleChange}
                    required
                />
            </label>

            <label>
                Target Date
                <input
                    type="date"
                    name="target_date"
                    value={formData.target_date}
                    onChange={handleChange}
                />
            </label>

            <div className="form-actions">
                <button type="button" onClick={onCancel}>
                    Cancel
                </button>

                <button type="submit" disabled={loading}>
                    {loading
                        ? "Saving..."
                        : goal ? "Update Goal" : "Create Goal"}
                </button>
            </div>
        </form>
    );
}

export default GoalForm;
