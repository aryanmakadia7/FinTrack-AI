
import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, RefreshCw } from "lucide-react";

import {
    getCategories,
    createCategory,
    deleteCategory
} from "../services/categoryService";

import "./Categories.css";

function Categories() {
    const [categories, setCategories] = useState([]);
    const [type, setType] = useState("EXPENSE");
    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        type: "EXPENSE",
        icon: "📌",
        color: "#4169e1"
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadCategories = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getCategories(type);

            setCategories(
                Array.isArray(data)
                    ? data
                    : data.categories || []
            );
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load categories. Please log in and try again."
            );
        } finally {
            setLoading(false);
        }
    }, [type]);

    useEffect(() => {
        const initialLoad = setTimeout(() => {
            loadCategories();
        }, 0);

        return () => {
            clearTimeout(initialLoad);
        };
    }, [loadCategories]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleCreate = async (event) => {
        event.preventDefault();
        setError("");

        try {
            await createCategory(formData);

            setShowForm(false);

            setFormData({
                name: "",
                type,
                icon: "📌",
                color: "#4169e1"
            });

            await loadCategories();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to create category."
            );
        }
    };

    const handleDelete = async (categoryId) => {
        if (!window.confirm("Delete this category?")) {
            return;
        }

        try {
            await deleteCategory(categoryId);
            await loadCategories();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to delete this category. It may already be in use."
            );
        }
    };

    return (
        <div className="page-content categories-page">
            <div className="categories-header">
                <div>
                    <h1 className="page-title">Categories</h1>
                    <p className="page-subtitle">
                        Organize your income and expenses.
                    </p>
                </div>

                <button
                    className="category-add-button"
                    type="button"
                    onClick={() => {
                        setFormData((previous) => ({
                            ...previous,
                            type
                        }));

                        setShowForm(!showForm);
                    }}
                >
                    <Plus size={18} />
                    Add Category
                </button>
            </div>

            <div className="category-tabs">
                <button
                    className={type === "EXPENSE" ? "selected" : ""}
                    onClick={() => setType("EXPENSE")}
                    type="button"
                >
                    Expense Categories
                </button>

                <button
                    className={type === "INCOME" ? "selected" : ""}
                    onClick={() => setType("INCOME")}
                    type="button"
                >
                    Income Categories
                </button>
            </div>

            {showForm && (
                <form className="category-form" onSubmit={handleCreate}>
                    <h3>Create Category</h3>

                    <label>
                        Category Name
                        <input
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="e.g. Groceries"
                            required
                        />
                    </label>

                    <label>
                        Type
                        <select
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                        >
                            <option value="EXPENSE">Expense</option>
                            <option value="INCOME">Income</option>
                        </select>
                    </label>

                    <label>
                        Icon (emoji)
                        <input
                            name="icon"
                            value={formData.icon}
                            onChange={handleChange}
                            maxLength="8"
                        />
                    </label>

                    <label>
                        Color
                        <input
                            type="color"
                            name="color"
                            value={formData.color}
                            onChange={handleChange}
                        />
                    </label>

                    <div className="category-form-actions">
                        <button
                            type="button"
                            onClick={() => setShowForm(false)}
                        >
                            Cancel
                        </button>

                        <button type="submit">
                            Save Category
                        </button>
                    </div>
                </form>
            )}

            {error && <div className="form-error">{error}</div>}

            <div className="dashboard-panel">
                <div className="categories-toolbar">
                    <h3>
                        {type === "EXPENSE" ? "Expense" : "Income"} Categories
                    </h3>

                    <button
                        className="refresh-button"
                        type="button"
                        onClick={loadCategories}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <p className="category-empty">
                        Loading categories...
                    </p>
                ) : categories.length === 0 ? (
                    <p className="category-empty">
                        No categories found.
                    </p>
                ) : (
                    <div className="category-grid">
                        {categories.map((category) => (
                            <div className="category-card" key={category.id}>
                            <div
    className="category-icon"
    style={{
        backgroundColor: category.color || "#edf2ff"
    }}
>
</div>

                                <div className="category-details">
                                    <h4>{category.name}</h4>
                                    <p>
                                        {category.is_system_default
                                            ? "Default category"
                                            : "Custom category"}
                                    </p>
                                </div>

                                {!category.is_system_default && (
                                    <button
                                        type="button"
                                        className="category-delete"
                                        aria-label={`Delete ${category.name}`}
                                        onClick={() =>
                                            handleDelete(category.id)
                                        }
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Categories;
