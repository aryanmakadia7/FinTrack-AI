
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

const COLORS = [
    "#6366f1",
    "#14b8a6",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#06b6d4",
    "#ec4899",
    "#84cc16"
];

function CategoryExpenseChart({ data = [] }) {
    const chartData = (Array.isArray(data) ? data : [])
        .map((item) => ({
            name: item.category_name || item.category || item.name || "Uncategorized",
            value: Number(item.amount ?? item.total_amount ?? item.total) || 0
        }))
        .filter((item) => item.value > 0);

    const formatCurrency = (value) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(Number(value) || 0);

    return (
        <div className="analytics-chart-card">
            <h3>Category-wise Expenses</h3>

            {chartData.length === 0 ? (
                <p className="chart-empty">
                    No category expense data available.
                </p>
            ) : (
                <ResponsiveContainer width="100%" height={320}>
                    <PieChart>
                        <Pie
                            data={chartData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={105}
                            label
                        >
                            {chartData.map((entry, index) => (
                                <Cell
                                    key={`${entry.name}-${index}`}
                                    fill={COLORS[index % COLORS.length]}
                                />
                            ))}
                        </Pie>

                        <Tooltip
                            formatter={(value) => formatCurrency(value)}
                        />

                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            )}
        </div>
    );
}

export default CategoryExpenseChart;
