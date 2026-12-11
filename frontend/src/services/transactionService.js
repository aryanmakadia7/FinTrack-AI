
import api from "./api";

const BASE_URL = "/api/v1/transactions";

export const getTransactions = async (page = 1, pageSize = 20) => {
    const response = await api.get(`${BASE_URL}/`, {
        params: {
            page,
            page_size: pageSize,
            sort_by: "transaction_date",
            sort_order: "desc",
        },
    });

    return response.data;
};

export const createTransaction = async (transactionData) => {
    const response = await api.post(`${BASE_URL}/`, transactionData);
    return response.data;
};

export const updateTransaction = async (id, transactionData) => {
    const response = await api.patch(
        `${BASE_URL}/${id}`,
        transactionData
    );

    return response.data;
};

export const deleteTransaction = async (id) => {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response.data;
};

export const searchTransactions = async (filters) => {
    const response = await api.get(`${BASE_URL}/search`, {
        params: filters,
    });

    return response.data;
};
