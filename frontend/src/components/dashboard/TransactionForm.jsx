
import { useEffect, useState } from "react";

import { createTransaction } from "../../services/transactionService";
import { getCategories } from "../../services/categoryService";

function TransactionForm({ onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        description: "",
        amount: "",
        transaction_type: "EXPENSE",
        category_id: "",
        payment_method: "UPI",
        transaction_date: new Date().toLocaleDateString("en-CA"),
        notes: "",
    });

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingCategories, setLoadingCategories] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadCategories = async () => {
            setLoadingCategories(true);

            try {
                const data = await getCategories(formData.transaction_type);
                const categoryList = Array.isArray(data)
                    ? data
                    : data.categories || [];

                // Remove duplicate category names from the dropdown.
                const uniqueCategories = Array.from(
                    new Map(
                        categoryList
                            .filter((category) => category.id && category.name)
                            .map((category) => [
                                category.name.trim().toLowerCase(),
                                category
                            ])
                    ).values()
                );

                setCategories(uniqueCategories);
            } catch {
                setCategories([]);
                setError("Unable to load categories.");
            } finally {
                setLoadingCategories(false);
            }
        };

        loadCategories();
    }, [formData.transaction_type]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
            ...(name === "transaction_type" ? { category_id: "" } : {})
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (Number(formData.amount) <= 0) {
            setError("Amount must be greater than zero.");
            return;
        }

        if (!formData.category_id) {
            setError("Please select a category.");
            return;
        }

        setLoading(true);

        try {
            const payload = {
                ...formData,
                amount: Number(formData.amount),
                category_id: Number(formData.category_id),
                transaction_date:
                    `${formData.transaction_date}T00:00:00+05:30`,
            };

            await createTransaction(payload);
            onSuccess?.();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                err.response?.data?.message ||
                "Unable to create transaction. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="transaction-form" onSubmit={handleSubmit}>
            <h3>Add New Transaction</h3>

            {error && <div className="form-error">{error}</div>}

            <label>
                Transaction Type
                <select
                    name="transaction_type"
                    value={formData.transaction_type}
                    onChange={handleChange}
                >
                    <option value="EXPENSE">Expense</option>
                    <option value="INCOME">Income</option>
                </select>
            </label>

            <label>
                Description
                <input
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="e.g. Grocery shopping"
                    required
                />
            </label>

            <label>
                Amount (₹)
                <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    min="0.01"
                    step="0.01"
                    placeholder="Enter amount"
                    required
                />
            </label>

            <label>
                Category
                <select
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleChange}
                    required
                    disabled={loadingCategories}
                >
                    <option value="">
                        {loadingCategories
                            ? "Loading categories..."
                            : "Select a category"}
                    </option>

                    {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {category.name}
                        </option>
                    ))}
                </select>
            </label>

            <label>
                Payment Method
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
            </label>

            <label>
                Transaction Date
                <input
                    type="date"
                    name="transaction_date"
                    value={formData.transaction_date}
                    onChange={handleChange}
                    required
                />
            </label>

            <label>
                Notes
                <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Additional details (optional)"
                    rows="3"
                />
            </label>

            <div className="form-actions">
                <button type="button" onClick={onCancel}>
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={
                        loading ||
                        loadingCategories ||
                        categories.length === 0
                    }
                >
                    {loading ? "Saving..." : "Save Transaction"}
                </button>
            </div>
        </form>
    );
}

export default TransactionForm;
