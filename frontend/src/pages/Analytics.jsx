
import { useEffect, useState } from "react";

import {
    getCategoryExpenses,
    getIncomeExpenses,
    getMonthlyTrends
} from "../services/analyticsService";

import CategoryExpenseChart from "../components/dashboard/CategoryExpenseChart";
import IncomeExpenseChart from "../components/dashboard/IncomeExpenseChart";
import MonthlyTrendChart from "../components/dashboard/MonthlyTrendChart";

import "./Analytics.css";

function Analytics() {
    const [categoryData, setCategoryData] = useState([]);
    const [incomeExpenseData, setIncomeExpenseData] = useState([]);
    const [monthlyData, setMonthlyData] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const loadAnalytics = async () => {
            try {
                setLoading(true);
                setError("");

                const [category, incomeExpense, monthly] = await Promise.all([
                    getCategoryExpenses(),
                    getIncomeExpenses(),
                    getMonthlyTrends()
                ]);

                if (!isMounted) return;

                setCategoryData(
                    Array.isArray(category?.categories)
                        ? category.categories
                        : []
                );

                // Convert the aggregate response into chart-compatible data.
                setIncomeExpenseData([
                    {
                        month: "Selected Period",
                        income: Number(incomeExpense?.income) || 0,
                        expenses: Number(incomeExpense?.expenses) || 0
                    }
                ]);

                setMonthlyData(
                    Array.isArray(monthly?.monthly_trends)
                        ? monthly.monthly_trends
                        : []
                );
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.response?.data?.detail ||
                        "Unable to load analytics."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadAnalytics();

        return () => {
            isMounted = false;
        };
    }, []);

    if (loading) {
        return (
            <div className="analytics-page">
                <h1>Analytics</h1>
                <p>Loading financial analytics...</p>
            </div>
        );
    }

    return (
        <div className="analytics-page">
            <div className="analytics-header">
                <div>
                    <h1>Financial Analytics</h1>
                    <p>Understand your spending and financial trends.</p>
                </div>
            </div>

            {error && <p className="analytics-error">{error}</p>}

            {!error && (
                <div className="analytics-grid">
                    <CategoryExpenseChart data={categoryData} />

                    <IncomeExpenseChart data={incomeExpenseData} />

                    <MonthlyTrendChart data={monthlyData} />
                </div>
            )}
        </div>
    );
}

export default Analytics;
