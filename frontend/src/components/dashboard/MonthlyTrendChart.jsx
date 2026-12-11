
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

function MonthlyTrendChart({ data = [] }) {
    const chartData = (Array.isArray(data) ? data : []).map((item) => ({
        month: item.month_name || item.month,
        income: Number(item.income) || 0,
        expenses: Number(item.expenses) || 0,
        balance: Number(item.balance) || 0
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
            <h3>Monthly Financial Trends</h3>

            {chartData.length === 0 ? (
                <p className="chart-empty">
                    No monthly trend data available.
                </p>
            ) : (
                <ResponsiveContainer width="100%" height={320}>
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis dataKey="month" />

                        <YAxis />

                        <Tooltip
                            formatter={(value) => formatCurrency(value)}
                        />

                        <Legend />

                        <Line
                            type="monotone"
                            dataKey="income"
                            stroke="#14b8a6"
                            strokeWidth={2}
                            name="Income"
                        />

                        <Line
                            type="monotone"
                            dataKey="expenses"
                            stroke="#ef4444"
                            strokeWidth={2}
                            name="Expenses"
                        />

                        <Line
                            type="monotone"
                            dataKey="balance"
                            stroke="#6366f1"
                            strokeWidth={2}
                            name="Balance"
                        />
                    </LineChart>
                </ResponsiveContainer>
            )}
        </div>
    );
}

export default MonthlyTrendChart;
