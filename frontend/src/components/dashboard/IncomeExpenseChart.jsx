
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

function IncomeExpenseChart({ data = [] }) {
    const chartData = (Array.isArray(data) ? data : [])
        .map((item) => ({
            month: item.month || item.label || "Unknown",
            income: Number(item.income) || 0,
            expenses: Number(item.expenses ?? item.expense) || 0
        }));

    const formatCurrency = (value) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(Number(value) || 0);

    return (
        <div className="analytics-chart-card">
            <h3>Income vs Expenses</h3>

            {chartData.length === 0 ? (
                <p className="chart-empty">
                    No income and expense data available.
                </p>
            ) : (
                <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis dataKey="month" />

                        <YAxis />

                        <Tooltip
                            formatter={(value) => formatCurrency(value)}
                        />

                        <Legend />

                        <Bar
                            dataKey="income"
                            fill="#14b8a6"
                            name="Income"
                            radius={[5, 5, 0, 0]}
                        />

                        <Bar
                            dataKey="expenses"
                            fill="#ef4444"
                            name="Expenses"
                            radius={[5, 5, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            )}
        </div>
    );
}

export default IncomeExpenseChart;
