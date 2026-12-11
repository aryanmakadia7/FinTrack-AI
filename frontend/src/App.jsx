
import { Suspense, lazy } from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";

// Lazy-loaded authentication pages
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));

// Lazy-loaded application pages
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Transactions = lazy(() => import("./pages/Transactions"));
const Categories = lazy(() => import("./pages/Categories"));
const Budgets = lazy(() => import("./pages/Budgets"));
const Goals = lazy(() => import("./pages/Goals"));
const Recurring = lazy(() => import("./pages/Recurring"));
const Subscriptions = lazy(() => import("./pages/Subscriptions"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Settings = lazy(() => import("./pages/Settings"));
const Reports = lazy(() => import("./pages/Reports"));
const MLInsights = lazy(() => import("./pages/MLInsights"));
const Assistant = lazy(() => import("./pages/Assistant"));

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Suspense
                    fallback={
                        <div
                            style={{
                                minHeight: "100vh",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "16px",
                                color: "var(--text-primary, #333)",
                            }}
                        >
                            Loading FinTrack AI...
                        </div>
                    }
                >
                    <Routes>
                        {/* Public authentication routes */}
                        <Route element={<GuestRoute />}>
                            <Route
                                path="/login"
                                element={<Login />}
                            />

                            <Route
                                path="/register"
                                element={<Register />}
                            />
                        </Route>

                        {/* Protected application routes */}
                        <Route element={<ProtectedRoute />}>
                            <Route element={<AppLayout />}>
                                <Route
                                    path="/"
                                    element={<Dashboard />}
                                />

                                <Route
                                    path="/transactions"
                                    element={<Transactions />}
                                />

                                <Route
                                    path="/categories"
                                    element={<Categories />}
                                />

                                <Route
                                    path="/budgets"
                                    element={<Budgets />}
                                />

                                <Route
                                    path="/goals"
                                    element={<Goals />}
                                />

                                <Route
                                    path="/recurring"
                                    element={<Recurring />}
                                />

                                <Route
                                    path="/subscriptions"
                                    element={<Subscriptions />}
                                />

                                <Route
                                    path="/notifications"
                                    element={<Notifications />}
                                />

                                <Route
                                    path="/analytics"
                                    element={<Analytics />}
                                />

                                <Route
                                    path="/settings"
                                    element={<Settings />}
                                />

                                <Route
                                    path="/reports"
                                    element={<Reports />}
                                />

                                <Route
                                    path="/ml-insights"
                                    element={<MLInsights />}
                                />

                                <Route
                                    path="/assistant"
                                    element={<Assistant />}
                                />
                            </Route>
                        </Route>

                        {/* Redirect unknown routes */}
                        <Route
                            path="*"
                            element={<Navigate to="/" replace />}
                        />
                    </Routes>
                </Suspense>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
