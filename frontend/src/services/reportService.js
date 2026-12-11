
import api from "./api";

const BASE_URL = "/api/v1/reports";

export const getReportSummary = async (startDate, endDate) => {
    const response = await api.get(`${BASE_URL}/summary`, {
        params: {
            start_date: startDate,
            end_date: endDate,
        },
    });

    return response.data;
};
