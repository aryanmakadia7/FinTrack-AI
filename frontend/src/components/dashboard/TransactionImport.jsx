
import { useState } from "react";
import { Upload } from "lucide-react";
import { importTransactions } from "../../services/transactionFileService";

function TransactionImport({ onSuccess }) {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!file) {
            setError("Please select a CSV file.");
            return;
        }

        if (!file.name.toLowerCase().endsWith(".csv")) {
            setError("Only CSV files are supported.");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError("File size must be less than 2 MB.");
            return;
        }

        try {
            setLoading(true);

            const result = await importTransactions(file);

            setMessage(
                result.message ||
                `Import completed. ${
                    result.imported_count ??
                    result.created_count ??
                    ""
                } transactions imported.`
            );

            // Refresh the transactions list after successful import
            if (onSuccess) {
                onSuccess();
            }

            // Clear selected file
            setFile(null);
            e.target.reset();

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to import transactions."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="transaction-file-action">

            <div>
                <h3>Import Transactions</h3>
                <p>
                    Upload a CSV file containing your transactions.
                    Maximum size: 2 MB.
                </p>
            </div>

            <form onSubmit={handleSubmit}>
                <input
                    type="file"
                    accept=".csv,text/csv"
                    onChange={(e) => {
                        setFile(e.target.files?.[0] || null);
                        setMessage("");
                        setError("");
                    }}
                />

                <button type="submit" disabled={loading}>
                    <Upload size={17} />
                    {loading ? "Importing..." : "Import CSV"}
                </button>
            </form>

            {message && (
                <p className="success-message">{message}</p>
            )}

            {error && (
                <p className="error-message">{error}</p>
            )}

        </div>
    );
}

export default TransactionImport;
