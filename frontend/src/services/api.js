
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 15000,
    headers: {
        "Content-Type": "application/json",
    },
});

// Attach authentication token to requests.
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("access_token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Handle API responses and errors.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const requestUrl = error.config?.url || "";

        const isLoginRequest = requestUrl.includes("/auth/login");
        const isRegisterRequest = requestUrl.includes("/auth/register");

        if (
            status === 401 &&
            localStorage.getItem("access_token") &&
            !isLoginRequest &&
            !isRegisterRequest
        ) {
            localStorage.removeItem("access_token");
            sessionStorage.removeItem("fintrack_assistant_messages");

            sessionStorage.setItem(
                "session_expired",
                "Your session has expired. Please log in again."
            );

            window.location.replace("/login");
        }

        if (!error.response) {
            error.message = error.code === "ECONNABORTED"
                ? "The server took too long to respond. Please try again."
                : "Unable to connect to the server. Please check your connection.";
        }

        return Promise.reject(error);
    }
);

export default api;
