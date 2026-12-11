import api from "./api";

const BASE_URL = "/api/v1/recurring";

export const getRecurringTransactions = async () => {
  const response = await api.get(`${BASE_URL}/`);
  return response.data;
};

export const createRecurringTransaction = async (data) => {
  const response = await api.post(`${BASE_URL}/`, data);
  return response.data;
};

export const updateRecurringStatus = async (id, is_active) => {
  const response = await api.patch(`${BASE_URL}/${id}`, {
    is_active,
  });
  return response.data;
};

export const deleteRecurringTransaction = async (id) => {
  const response = await api.delete(`${BASE_URL}/${id}`);
  return response.data;
};

export default {
  getRecurringTransactions,
  createRecurringTransaction,
  updateRecurringStatus,
  deleteRecurringTransaction,
};