
import api from "./api";

const BASE_URL = "/api/v1/ml";

export const predictCategory = async (data) => {
    const response = await api.post(
        `${BASE_URL}/predict-category`,
        data
    );
    return response.data;
};

export const predictNextMonthExpenses = async () => {
    const response = await api.get(
        `${BASE_URL}/predict-next-month`
    );
    return response.data;
};

export const detectAnomaly = async (data) => {
    const response = await api.post(
        `${BASE_URL}/detect-anomaly`,
        data
    );
    return response.data;
};
