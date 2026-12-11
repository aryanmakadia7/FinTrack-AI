
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function GuestRoute() {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div className="page-loading">
                Loading FinTrack AI...
            </div>
        );
    }

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default GuestRoute;
