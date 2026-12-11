
import { useState } from "react";
import { predictCategory } from "../../services/mlService";

function CategoryPrediction() {
    const [description, setDescription] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setResult(null);
        setError("");

        if (!description.trim()) {
            setError("Please enter a transaction description.");
            return;
        }

        try {
            setLoading(true);

            const data = await predictCategory({
                description: description.trim(),
            });

            setResult(data);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to predict category."
            );
        } finally {
            setLoading(false);
        }
    };

    const confidence = Number(result?.confidence_percentage);
    const hasConfidence = Number.isFinite(confidence);

    return (
        <div className="ml-feature-card">
            <h3>AI Expense Category Prediction</h3>

            <p>
                Enter a transaction description to predict its category.
            </p>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Example: Lunch at restaurant"
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Predicting..." : "Predict Category"}
                </button>
            </form>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {result && (
                <div className="ml-result">
                    <strong>Predicted Category:</strong>

                    <h3>
                        {result.predicted_category ||
                            result.category ||
                            "Prediction received"}
                    </h3>

                    {hasConfidence && (
                        <div>
                            <strong>Model Confidence:</strong>

                            <p>{confidence.toFixed(2)}%</p>
                        </div>
                    )}

                    {result.needs_user_confirmation && (
                        <p className="error-message">
                            Please verify this category before saving
                            your transaction. The model is not sufficiently
                            confident in this prediction.
                        </p>
                    )}

                    {!result.needs_user_confirmation && (
                        <p>
                            The model is sufficiently confident in
                            this prediction.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

export default CategoryPrediction;
