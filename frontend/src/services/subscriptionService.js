
import api from "./api";

const BASE_URL = "/api/v1/subscriptions";

export const getSubscriptions = async () => {
    const response = await api.get(`${BASE_URL}/`);
    return response.data;
};

export const getUpcomingSubscriptions = async () => {
    const response = await api.get(`${BASE_URL}/upcoming`);
    return response.data;
};

export const createSubscription = async (data) => {
    const response = await api.post(`${BASE_URL}/`, data);
    return response.data;
};

export const updateSubscription = async (id, data) => {
    const response = await api.patch(`${BASE_URL}/${id}`, data);
    return response.data;
};

export const deleteSubscription = async (id) => {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response.data;
};

export default {
    getSubscriptions,
    getUpcomingSubscriptions,
    createSubscription,
    updateSubscription,
    deleteSubscription
};
