
import api from "./api";

const BASE_URL = "/api/v1/auth";

// Register a new user.
export const registerUser = async (userData) => {
    const response = await api.post(
        `${BASE_URL}/register`,
        userData
    );

    return response.data;
};

// Log in an existing user.
export const loginUser = async (credentials) => {
    const response = await api.post(
        `${BASE_URL}/login`,
        credentials
    );

    return response.data;
};

// Retrieve the currently authenticated user.
export const getCurrentUser = async () => {
    const response = await api.get(
        `${BASE_URL}/me`
    );

    return response.data;
};

// Change the account password.
export const changePassword = async (passwordData) => {
    const response = await api.post(
        `${BASE_URL}/change-password`,
        passwordData
    );

    return response.data;
};

// Clear local authentication data.
export const logoutUser = () => {
    localStorage.removeItem("access_token");

    sessionStorage.removeItem(
        "fintrack_assistant_messages"
    );
};

export default {
    registerUser,
    loginUser,
    getCurrentUser,
    changePassword,
    logoutUser,
};
