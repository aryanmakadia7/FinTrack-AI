
import api from "./api";

const BASE_URL = "/api/v1/dashboard";

export const getDashboardSummary = async () => {
    const response = await api.get(`${BASE_URL}/summary`);
    return response.data;
};

export default {
    getDashboardSummary
};
