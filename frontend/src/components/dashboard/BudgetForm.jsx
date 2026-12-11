
import { useEffect, useState } from "react";
import { getCategories } from "../../services/categoryService";
import { createBudget } from "../../services/budgetService";

function BudgetForm({ onSuccess, onCancel }) {
    const today = new Date();

    const [formData, setFormData] = useState({
        category_id: "",
        monthly_limit: "",
        month: today.getMonth() + 1,
        year: today.getFullYear()
    });

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const data = await getCategories("EXPENSE");
                const categoryList = Array.isArray(data)
                    ? data
                    : data.categories || [];

                setCategories(categoryList);
            } catch {
                setError("Unable to load expense categories.");
            } finally {
                setLoadingCategories(false);
            }
        };

        loadCategories();
    }, []);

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

        if (Number(formData.monthly_limit) <= 0) {
            setError("Monthly budget must be greater than zero.");
            return;
        }

        if (!formData.category_id) {
            setError("Please select a category.");
            return;
        }

        setLoading(true);

        try {
            await createBudget({
                category_id: Number(formData.category_id),
                monthly_limit: Number(formData.monthly_limit),
                month: Number(formData.month),
                year: Number(formData.year)
            });

            onSuccess?.();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                err.response?.data?.message ||
                "Unable to create budget."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="budget-form" onSubmit={handleSubmit}>
            <h3>Create Monthly Budget</h3>

            {error && <div className="form-error">{error}</div>}

            <div className="budget-form-grid">
                <label className="budget-form-field">
                    Expense Category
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

                <label className="budget-form-field">
                    Monthly Limit (₹)
                    <input
                        type="number"
                        name="monthly_limit"
                        value={formData.monthly_limit}
                        onChange={handleChange}
                        min="0.01"
                        step="0.01"
                        placeholder="Enter monthly limit"
                        required
                    />
                </label>

                <label className="budget-form-field">
                    Month
                    <select
                        name="month"
                        value={formData.month}
                        onChange={handleChange}
                    >
                        {Array.from({ length: 12 }, (_, index) => (
                            <option key={index + 1} value={index + 1}>
                                {new Date(2000, index).toLocaleString(
                                    "en-IN",
                                    { month: "long" }
                                )}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="budget-form-field">
                    Year
                    <input
                        type="number"
                        name="year"
                        value={formData.year}
                        onChange={handleChange}
                        min="2020"
                        max="2100"
                        required
                    />
                </label>
            </div>

            <div className="form-actions">
                <button type="button" onClick={onCancel}>
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={loading || loadingCategories}
                >
                    {loading ? "Saving..." : "Create Budget"}
                </button>
            </div>
        </form>
    );
}

export default BudgetForm;
