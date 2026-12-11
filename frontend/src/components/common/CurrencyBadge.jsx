
const CurrencyBadge = ({ className = "" }) => {
    return (
        <span
            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 ${className}`}
        >
            ₹ INR
        </span>
    );
};

export default CurrencyBadge;
