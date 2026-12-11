
import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    getCurrentUser,
    loginUser,
    logoutUser,
    registerUser,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const authRequestId = useRef(0);

    // Load the logged-in user when the application starts.
    useEffect(() => {
        let isMounted = true;

        const loadUser = async () => {
            const token = localStorage.getItem("access_token");

            if (!token) {
                if (isMounted) {
                    setLoading(false);
                }
                return;
            }

            try {
                const userData = await getCurrentUser();

                if (isMounted) {
                    setUser(userData);
                }
            } catch {
                logoutUser();

                if (isMounted) {
                    setUser(null);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadUser();

        return () => {
            isMounted = false;
        };
    }, []);

    // Synchronize authentication across browser tabs.
    useEffect(() => {
        const handleStorageChange = async (event) => {
            if (event.key !== "access_token") {
                return;
            }

            const requestId = ++authRequestId.current;

            if (!event.newValue) {
                setUser(null);
                return;
            }

            try {
                const userData = await getCurrentUser();

                if (
                    requestId === authRequestId.current &&
                    localStorage.getItem("access_token") === event.newValue
                ) {
                    setUser(userData);
                }
            } catch {
                if (
                    requestId === authRequestId.current &&
                    localStorage.getItem("access_token") === event.newValue
                ) {
                    logoutUser();
                    setUser(null);
                }
            }
        };

        window.addEventListener("storage", handleStorageChange);

        return () => {
            window.removeEventListener("storage", handleStorageChange);
        };
    }, []);

    // Log in and load the user's profile.
    const login = async (credentials) => {
        const result = await loginUser(credentials);

        if (!result?.access_token) {
            throw new Error(
                "Login response did not contain an access token."
            );
        }

        localStorage.setItem("access_token", result.access_token);

        try {
            const userData = await getCurrentUser();
            setUser(userData);
            return userData;
        } catch (error) {
            logoutUser();
            setUser(null);
            throw error;
        }
    };

    // Register a new user.
    const register = async (userData) => {
        return await registerUser(userData);
    };

    // Log out the current user.
    const logout = () => {
        authRequestId.current += 1;
        logoutUser();
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAuthenticated: !!user,
                login,
                register,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// The hook is intentionally exported alongside AuthProvider.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
}
