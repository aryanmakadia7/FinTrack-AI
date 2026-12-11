
import { useCallback, useEffect, useState } from "react";
import {
    FileText,
    TrendingUp,
    TrendingDown,
    PiggyBank
} from "lucide-react";

import { getReportSummary } from "../services/reportService";
import "./Reports.css";

function Reports() {
    const today = new Date();

    const firstDay = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
    );

    const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const [startDate, setStartDate] = useState(formatDate(firstDay));
    const [endDate, setEndDate] = useState(formatDate(today));
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        }).format(Number(amount) || 0);

    const loadReport = useCallback(async (start, end) => {
        if (start > end) {
            setError("Start date cannot be after end date.");
            setReport(null);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const data = await getReportSummary(start, end);
            setReport(data);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load report."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const initialLoad = setTimeout(() => {
            loadReport(startDate, endDate);
        }, 0);

        return () => {
            clearTimeout(initialLoad);
        };
    }, [loadReport, startDate, endDate]);

    const handleSubmit = (event) => {
        event.preventDefault();
        loadReport(startDate, endDate);
    };

    const cards = [
        {
            title: "Total Income",
            value: report?.total_income,
            icon: TrendingUp,
            className: "report-income",
        },
        {
            title: "Total Expenses",
            value: report?.total_expenses,
            icon: TrendingDown,
            className: "report-expenses",
        },
        {
            title: "Net Savings",
            value: report?.net_savings,
            icon: PiggyBank,
            className: "report-savings",
        },
        {
            title: "Savings Rate",
            value: report?.savings_rate_percentage,
            suffix: "%",
            icon: FileText,
            className: "report-rate",
        },
    ];

    return (
        <div className="page-content reports-page">
            <div className="reports-heading">
                <div>
                    <h1 className="page-title">Financial Reports</h1>
                    <p className="page-subtitle">
                        Understand your financial performance over time.
                    </p>
                </div>
            </div>

            <form className="report-filter" onSubmit={handleSubmit}>
                <div>
                    <label>Start Date</label>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(event) =>
                            setStartDate(event.target.value)
                        }
                        required
                    />
                </div>

                <div>
                    <label>End Date</label>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(event) =>
                            setEndDate(event.target.value)
                        }
                        max={formatDate(today)}
                        required
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? "Generating..." : "Generate Report"}
                </button>
            </form>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {loading && (
                <p>Loading your financial report...</p>
            )}

            {!loading && report && (
                <>
                    <div className="report-summary-grid">
                        {cards.map((card) => {
                            const Icon = card.icon;

                            return (
                                <div
                                    className={`report-card ${card.className}`}
                                    key={card.title}
                                >
                                    <div className="report-card-icon">
                                        <Icon size={22} />
                                    </div>

                                    <p>{card.title}</p>

                                    <h2>
                                        {card.suffix
                                            ? `${Number(card.value || 0).toFixed(2)}${card.suffix}`
                                            : formatCurrency(card.value)}
                                    </h2>
                                </div>
                            );
                        })}
                    </div>

                    <div className="report-extra">
                        <h3>Additional Information</h3>

                        <div className="report-extra-row">
                            <span>Average Monthly Expenses</span>
                            <strong>
                                {formatCurrency(
                                    report.average_monthly_expenses
                                )}
                            </strong>
                        </div>

                        <div className="report-extra-row">
                            <span>Report Period</span>
                            <strong>
                                {startDate} to {endDate}
                            </strong>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default Reports;
