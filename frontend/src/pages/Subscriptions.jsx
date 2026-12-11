
import { useCallback, useEffect, useState } from "react";

import {
    getSubscriptions,
    updateSubscription,
    deleteSubscription
} from "../services/subscriptionService";

import SubscriptionForm from "../components/dashboard/SubscriptionForm";
import SubscriptionCard from "../components/dashboard/SubscriptionCard";

import "./Subscriptions.css";

function Subscriptions() {
    const [subscriptions, setSubscriptions] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadSubscriptions = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getSubscriptions();

            setSubscriptions(
                Array.isArray(data)
                    ? data
                    : data.subscriptions || []
            );
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load subscriptions."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const initialLoad = setTimeout(() => {
            loadSubscriptions();
        }, 0);

        return () => {
            clearTimeout(initialLoad);
        };
    }, [loadSubscriptions]);

    const handleToggle = async (subscription) => {
        try {
            await updateSubscription(subscription.id, {
                is_active: !subscription.is_active
            });

            await loadSubscriptions();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to update subscription."
            );
        }
    };

    const handleDelete = async (id) => {
        if (
            !window.confirm(
                "Are you sure you want to delete this subscription?"
            )
        ) {
            return;
        }

        try {
            await deleteSubscription(id);
            await loadSubscriptions();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to delete subscription."
            );
        }
    };

    const handleFormSuccess = async () => {
        setShowForm(false);
        await loadSubscriptions();
    };

    const activeCount = subscriptions.filter(
        (subscription) => subscription.is_active
    ).length;

    const monthlyTotal = subscriptions
        .filter((subscription) => subscription.is_active)
        .reduce((total, subscription) => {
            const amount = Number(subscription.amount) || 0;

            const multiplier = {
                WEEKLY: 52 / 12,
                MONTHLY: 1,
                QUARTERLY: 1 / 3,
                YEARLY: 1 / 12
            };

            return total + amount * (
                multiplier[subscription.billing_cycle] || 1
            );
        }, 0);

    return (
        <div className="subscriptions-page">
            <div className="subscriptions-header">
                <div>
                    <h1>Subscriptions</h1>
                    <p>
                        Manage your regular subscription payments.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowForm(!showForm)}
                >
                    {showForm ? "Close Form" : "+ Add Subscription"}
                </button>
            </div>

            <div className="subscription-summary">
                <div className="subscription-summary-card">
                    <span>Active Subscriptions</span>
                    <h2>{activeCount}</h2>
                </div>

                <div className="subscription-summary-card">
                    <span>Estimated Monthly Cost</span>
                    <h2>
                        ₹{monthlyTotal.toLocaleString("en-IN", {
                            maximumFractionDigits: 2
                        })}
                    </h2>
                </div>
            </div>

            {showForm && (
                <SubscriptionForm
                    onSuccess={handleFormSuccess}
                    onCancel={() => setShowForm(false)}
                />
            )}

            {error && (
                <p className="subscription-error">{error}</p>
            )}

            {loading ? (
                <p>Loading subscriptions...</p>
            ) : subscriptions.length === 0 ? (
                <div className="subscriptions-empty">
                    <h3>No subscriptions added yet</h3>
                    <p>
                        Add your regular payments to keep track of them.
                    </p>
                </div>
            ) : (
                <div className="subscriptions-grid">
                    {subscriptions.map((subscription) => (
                        <SubscriptionCard
                            key={subscription.id}
                            subscription={subscription}
                            onToggle={handleToggle}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default Subscriptions;
