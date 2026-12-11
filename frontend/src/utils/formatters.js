
/**
 * FinTrack AI - Indian Locale Formatters (en-IN)
 */

// Format amounts in Indian Rupees.
export const formatINR = (amount, includeDecimals = true) => {
    const numericAmount = Number(amount);

    const safeAmount = Number.isFinite(numericAmount)
        ? numericAmount
        : 0;

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: includeDecimals ? 2 : 0,
        maximumFractionDigits: includeDecimals ? 2 : 0,
    }).format(safeAmount);
};

// Format dates using the Indian locale.
export const formatIndianDate = (isoDateString) => {
    if (!isoDateString) {
        return "N/A";
    }

    const date = new Date(isoDateString);

    if (Number.isNaN(date.getTime())) {
        return "N/A";
    }

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata",
    }).format(date);
};

// Format large amounts using Indian numbering units.
export const formatIndianCompact = (amount) => {
    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount)) {
        return formatINR(0, false);
    }

    const value = Math.abs(numericAmount);
    const sign = numericAmount < 0 ? "-" : "";

    if (value >= 10000000) {
        return `${sign}₹${(value / 10000000).toFixed(2)} Cr`;
    }

    if (value >= 100000) {
        return `${sign}₹${(value / 100000).toFixed(2)} L`;
    }

    if (value >= 1000) {
        return `${sign}₹${(value / 1000).toFixed(1)} K`;
    }

    return formatINR(numericAmount, false);
};
