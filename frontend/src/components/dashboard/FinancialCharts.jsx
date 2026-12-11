
import { useEffect, useState } from "react";

import {
    getCategoryExpenses,
    getMonthlyTrends
} from "../../services/analyticsService";

import CategoryExpenseChart from "./CategoryExpenseChart";
import IncomeExpenseChart from "./IncomeExpenseChart";

function FinancialCharts() {
    const [categoryData, setCategoryData] = useState([]);
    const [incomeExpenseData, setIncomeExpenseData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const loadCharts = async () => {
            try {
                const [category, monthlyTrends] = await Promise.all([
                    getCategoryExpenses(),
                    getMonthlyTrends()
                ]);

                if (!isMounted) return;

                setCategoryData(
                    Array.isArray(category?.categories)
                        ? category.categories
                        : []
                );

                setIncomeExpenseData(
                    Array.isArray(monthlyTrends?.monthly_trends)
                        ? monthlyTrends.monthly_trends
                        : []
                );

                setError("");
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.response?.data?.detail ||
                        "Unable to load financial charts."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadCharts();

        return () => {
            isMounted = false;
        };
    }, []);

    if (loading) {
        return (
            <div className="charts-grid">
                <div className="dashboard-panel">
                    <p>Loading financial charts...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-panel">
                <p>{error}</p>
            </div>
        );
    }

    return (
        <div className="charts-grid">
            <div className="dashboard-panel">
                <IncomeExpenseChart data={incomeExpenseData} />
            </div>

            <div className="dashboard-panel">
                <CategoryExpenseChart data={categoryData} />
            </div>
        </div>
    );
}

export default FinancialCharts;
