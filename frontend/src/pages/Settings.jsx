
import { useEffect, useState } from "react";
import {
    getProfile,
    updateProfile,
} from "../services/profileService";
import PasswordChangeForm from "../components/dashboard/PasswordChangeForm";
import "./Settings.css";

function Settings() {
    const [profile, setProfile] = useState({
        full_name: "",
        currency_preference: "INR",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const data = await getProfile();

                setProfile({
                    full_name: data.full_name || "",
                    currency_preference:
                        data.currency_preference || "INR",
                });
            } catch (err) {
                setError(
                    err.response?.data?.detail ||
                    "Unable to load profile."
                );
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, []);

    const handleChange = (e) => {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        try {
            setSaving(true);
            const updated = await updateProfile(profile);

            setProfile({
                full_name: updated.full_name ?? profile.full_name,
                currency_preference:
                    updated.currency_preference ??
                    profile.currency_preference,
            });

            setMessage("Profile updated successfully.");
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="page-content settings-page">
                <h2>Loading settings...</h2>
            </div>
        );
    }

    return (
        <div className="page-content settings-page">
            <div className="settings-heading">
                <h1 className="page-title">Settings</h1>
                <p className="page-subtitle">
                    Manage your profile and account preferences.
                </p>
            </div>

            <div className="settings-section">
                <h2>Profile Information</h2>

                <form className="settings-form" onSubmit={handleSubmit}>
                    <label>Full Name</label>
                    <input
                        type="text"
                        name="full_name"
                        value={profile.full_name}
                        onChange={handleChange}
                        minLength={2}
                        maxLength={100}
                        required
                    />

                    <label>Preferred Currency</label>
                    <select
                        name="currency_preference"
                        value={profile.currency_preference}
                        onChange={handleChange}
                    >
                        <option value="INR">INR - Indian Rupee</option>
                        <option value="USD">USD - US Dollar</option>
                        <option value="EUR">EUR - Euro</option>
                        <option value="GBP">GBP - British Pound</option>
                    </select>

                    {message && (
                        <p className="success-message">{message}</p>
                    )}

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    <button type="submit" disabled={saving}>
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </form>
            </div>

            <div className="settings-section">
                <PasswordChangeForm />
            </div>
        </div>
    );
}

export default Settings;
