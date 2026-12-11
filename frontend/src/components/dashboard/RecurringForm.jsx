import { useEffect, useState } from "react";
import { getCategories } from "../../services/categoryService";
import { createRecurringTransaction } from "../../services/recurringService";

function RecurringForm({ onSuccess, onCancel }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    transaction_type: "EXPENSE",
    category_id: "",
    payment_method: "UPI",
    frequency: "MONTHLY",
    next_due_date: "",
    end_date: "",
  });

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getCategories(formData.transaction_type);
        setCategories(
          Array.isArray(data) ? data : data.categories || []
        );
      } catch {
        setError("Could not load categories.");
      }
    };

    loadCategories();
  }, [formData.transaction_type]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "transaction_type" ? { category_id: "" } : {}),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!formData.category_id) {
      setError("Please select a category.");
      return;
    }

    try {
      setLoading(true);

      await createRecurringTransaction({
        ...formData,
        amount: Number(formData.amount),
        category_id: Number(formData.category_id),
        next_due_date: formData.next_due_date,
        end_date: formData.end_date || null,
      });

      onSuccess();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Could not create recurring transaction."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="recurring-form" onSubmit={handleSubmit}>
      <h2>Create Recurring Transaction</h2>

      {error && <p className="form-error">{error}</p>}

      <label>Description</label>
      <input
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="e.g. Monthly rent"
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

      <label>Transaction Type</label>
      <select
        name="transaction_type"
        value={formData.transaction_type}
        onChange={handleChange}
      >
        <option value="EXPENSE">Expense</option>
        <option value="INCOME">Income</option>
      </select>

      <label>Category</label>
      <select
        name="category_id"
        value={formData.category_id}
        onChange={handleChange}
        required
      >
        <option value="">Select category</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      <label>Payment Method</label>
      <select
        name="payment_method"
        value={formData.payment_method}
        onChange={handleChange}
      >
        <option value="UPI">UPI</option>
        <option value="CASH">Cash</option>
        <option value="CARD">Card</option>
        <option value="BANK_TRANSFER">Bank Transfer</option>
        <option value="OTHER">Other</option>
      </select>

      <label>Frequency</label>
      <select
        name="frequency"
        value={formData.frequency}
        onChange={handleChange}
      >
        <option value="DAILY">Daily</option>
        <option value="WEEKLY">Weekly</option>
        <option value="MONTHLY">Monthly</option>
        <option value="YEARLY">Yearly</option>
      </select>

      <label>Next Due Date</label>
      <input
        type="date"
        name="next_due_date"
        value={formData.next_due_date}
        onChange={handleChange}
        required
      />

      <label>End Date (Optional)</label>
      <input
        type="date"
        name="end_date"
        value={formData.end_date}
        onChange={handleChange}
      />

      <div className="form-actions">
        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Create Schedule"}
        </button>

        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default RecurringForm;