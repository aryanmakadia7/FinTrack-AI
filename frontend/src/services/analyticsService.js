
import api from "./api";

const BASE_URL = "/api/v1/analytics";

const getIndiaDateParts = () =>
    new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

const getCurrentYear = () => {
    const parts = getIndiaDateParts();
    return Number(parts.find((part) => part.type === "year").value);
};

const getToday = () => {
    const parts = getIndiaDateParts();
    const year = parts.find((part) => part.type === "year").value;
    const month = parts.find((part) => part.type === "month").value;
    const day = parts.find((part) => part.type === "day").value;

    return `${year}-${month}-${day}`;
};

const getStartOfYear = () => `${getCurrentYear()}-01-01`;

export const getCategoryExpenses = async (
    startDate = getStartOfYear(),
    endDate = getToday()
) => {
    const response = await api.get(`${BASE_URL}/category-expenses`, {
        params: {
            start_date: startDate,
            end_date: endDate
        }
    });

    return response.data;
};

export const getIncomeExpenses = async (
    startDate = getStartOfYear(),
    endDate = getToday()
) => {
    const response = await api.get(`${BASE_URL}/income-expenses`, {
        params: {
            start_date: startDate,
            end_date: endDate
        }
    });

    return response.data;
};

export const getMonthlyTrends = async (year = getCurrentYear()) => {
    const response = await api.get(`${BASE_URL}/monthly-trends`, {
        params: { year }
    });

    return response.data;
};

export default {
    getCategoryExpenses,
    getIncomeExpenses,
    getMonthlyTrends
};
