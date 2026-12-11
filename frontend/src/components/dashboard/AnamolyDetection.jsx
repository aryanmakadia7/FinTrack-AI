
import { useState } from "react";
import { detectAnomaly } from "../../services/mlService";

function AnomalyDetection() {
    const [amount, setAmount] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setResult(null);
        setError("");

        if (!amount || Number(amount) <= 0) {
            setError("Enter a valid transaction amount.");
            return;
        }

        try {
            setLoading(true);

            const data = await detectAnomaly({
                amount: Number(amount),
            });

            setResult(data);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to analyze transaction."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ml-feature-card">
            <h3>Unusual Expense Detection</h3>
            <p>
                Check whether a transaction amount looks unusual compared
                with your spending history.
            </p>

            <form onSubmit={handleSubmit}>
                <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount in INR"
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Analyzing..." : "Check Transaction"}
                </button>
            </form>

            {error && <p className="error-message">{error}</p>}

            {result && (
                <div className="ml-result">
                    <strong>Analysis Result</strong>
                    <p>
                        {result.is_anomaly === true
                            ? "This transaction may be unusual."
                            : result.is_anomaly === false
                            ? "No unusual spending pattern detected."
                            : result.message || "Analysis completed."}
                    </p>
                </div>
            )}
        </div>
    );
}

export default AnomalyDetection;
