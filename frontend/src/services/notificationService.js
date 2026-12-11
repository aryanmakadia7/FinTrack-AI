
import api from "./api";

const BASE_URL = "/api/v1/notifications";

export const getNotifications = async () => {
    const response = await api.get(`${BASE_URL}/`);
    return response.data;
};

export const markNotificationAsRead = async (id) => {
    const response = await api.patch(`${BASE_URL}/${id}/read`);
    return response.data;
};

export const markAllNotificationsAsRead = async () => {
    const response = await api.patch(`${BASE_URL}/mark-all-read`);
    return response.data;
};

export const deleteNotification = async (id) => {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response.data;
};

export default {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
};
