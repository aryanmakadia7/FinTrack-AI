
import api from "./api";

const PROFILE_URL = "/api/v1/profile";
const AUTH_URL = "/api/v1/auth";

export const getProfile = async () => {
    const response = await api.get(`${PROFILE_URL}/`);
    return response.data;
};

export const updateProfile = async (profileData) => {
    const response = await api.patch(`${PROFILE_URL}/`, profileData);
    return response.data;
};

export const changePassword = async (passwordData) => {
    const response = await api.post(
        `${AUTH_URL}/change-password`,
        passwordData
    );
    return response.data;
};
