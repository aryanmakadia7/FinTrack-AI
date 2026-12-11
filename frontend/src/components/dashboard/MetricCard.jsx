
import { formatINR } from "../../utils/formatters";
import { TrendingUp, TrendingDown } from "lucide-react";

export const MetricCard = ({
    title,
    amount,
    change,
    isPositive,
    subtitle,
    icon: Icon,
    color = "blue",
}) => {
    const colorMap = {
        blue: "bg-blue-50 text-blue-600 border-blue-100",
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
        rose: "bg-rose-50 text-rose-600 border-rose-100",
        amber: "bg-amber-50 text-amber-600 border-amber-100",
    };

    return (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500 tracking-wide uppercase">
                    {title}
                </span>

                {Icon && (
                    <div
                        className={`p-2 rounded-lg border ${
                            colorMap[color] || colorMap.blue
                        }`}
                    >
                        <Icon size={18} />
                    </div>
                )}
            </div>

            <div>
                <div className="text-2xl font-bold text-slate-900 tracking-tight">
                    {formatINR(amount)}
                </div>

                {(change !== undefined || subtitle) && (
                    <div className="mt-2 flex items-center text-xs space-x-1.5">
                        {change !== undefined && (
                            <span
                                className={`inline-flex items-center font-medium ${
                                    isPositive
                                        ? "text-emerald-600"
                                        : "text-rose-600"
                                }`}
                            >
                                {isPositive ? (
                                    <TrendingUp size={13} className="mr-0.5" />
                                ) : (
                                    <TrendingDown size={13} className="mr-0.5" />
                                )}
                                {change}%
                            </span>
                        )}

                        <span className="text-slate-400">
                            {subtitle || "vs last month"}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MetricCard;
