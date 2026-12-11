
import { useState } from "react";
import { changePassword } from "../../services/profileService";

function PasswordChangeForm() {
    const [form, setForm] = useState({
        current_password: "",
        new_password: "",
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        if (form.new_password.length < 8) {
            setError("New password must contain at least 8 characters.");
            return;
        }

        try {
            setLoading(true);
            const response = await changePassword(form);

            setMessage(response.message || "Password changed successfully.");
            setForm({
                current_password: "",
                new_password: "",
            });
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to change password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="settings-form" onSubmit={handleSubmit}>
            <h3>Change Password</h3>

            <label>Current Password</label>
            <input
                type="password"
                name="current_password"
                value={form.current_password}
                onChange={handleChange}
                required
            />

            <label>New Password</label>
            <input
                type="password"
                name="new_password"
                value={form.new_password}
                onChange={handleChange}
                minLength={8}
                required
            />

            {message && <p className="success-message">{message}</p>}
            {error && <p className="error-message">{error}</p>}

            <button type="submit" disabled={loading}>
                {loading ? "Updating..." : "Update Password"}
            </button>
        </form>
    );
}

export default PasswordChangeForm;
