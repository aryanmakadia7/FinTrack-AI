
import api from "./api";

const BASE_URL = "/api/v1/transaction-files";

export const exportTransactions = async () => {
    const response = await api.get(`${BASE_URL}/export`, {
        responseType: "blob",
    });

    return response.data;
};

export const importTransactions = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post(
        `${BASE_URL}/import`,
        formData
    );

    return response.data;
};
