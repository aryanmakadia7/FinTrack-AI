
import { useState } from "react";
import { Download } from "lucide-react";
import { exportTransactions } from "../../services/transactionFileService";

function TransactionExport() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleExport = async () => {
        setLoading(true);
        setError("");

        try {
            const blob = await exportTransactions();
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = "fintrack_transactions.csv";

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to export transactions."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="transaction-file-action">
            <div>
                <h3>Export Transactions</h3>
                <p>Download your transaction history as a CSV file.</p>
            </div>

            <button
                type="button"
                onClick={handleExport}
                disabled={loading}
            >
                <Download size={17} />
                {loading ? "Exporting..." : "Export CSV"}
            </button>

            {error && <p className="error-message">{error}</p>}
        </div>
    );
}

export default TransactionExport;
