
import { useState } from "react";
import { predictNextMonthExpenses } from "../../services/mlService";

function ExpensePrediction() {
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handlePrediction = async () => {
        setLoading(true);
        setError("");
        setPrediction(null);

        try {
            const data = await predictNextMonthExpenses();
            setPrediction(data);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to predict next month's expenses."
            );
        } finally {
            setLoading(false);
        }
    };

    const amount =
        prediction?.predicted_expenses ??
        prediction?.predicted_amount ??
        prediction?.prediction;

    return (
        <div className="ml-feature-card">
            <h3>Next Month Expense Prediction</h3>
            <p>
                Use your previous spending history to estimate next month's
                expenses.
            </p>

            <button onClick={handlePrediction} disabled={loading}>
                {loading ? "Analyzing..." : "Predict Expenses"}
            </button>

            {error && <p className="error-message">{error}</p>}

            {prediction && (
                <div className="ml-result">
                    <strong>Predicted Expenses</strong>
                    <h2>
                        {amount !== undefined
                            ? new Intl.NumberFormat("en-IN", {
                                  style: "currency",
                                  currency: "INR",
                              }).format(Number(amount))
                            : "Prediction received"}
                    </h2>
                </div>
            )}
        </div>
    );
}

export default ExpensePrediction;
