
import api from "./api";

const BASE_URL = "/api/v1/budgets";

export const getBudgets = async () => {
    const response = await api.get(`${BASE_URL}/`);
    return response.data;
};

export const createBudget = async (budgetData) => {
    const response = await api.post(`${BASE_URL}/`, budgetData);
    return response.data;
};

export const deleteBudget = async (budgetId) => {
    const response = await api.delete(`${BASE_URL}/${budgetId}`);
    return response.data;
};

export const getBudgetProgress = async (budgetId) => {
    const response = await api.get(
        `${BASE_URL}/${budgetId}/progress`
    );

    return response.data;
};
