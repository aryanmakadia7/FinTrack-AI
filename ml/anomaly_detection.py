
import numpy as np

from sklearn.ensemble import IsolationForest


def detect_anomalies(transaction_amounts):
    """
    Detect unusual transaction amounts.

    transaction_amounts should contain historical
    transaction amounts for one user.
    """

    amounts = np.array(
        transaction_amounts,
        dtype=float
    )

    if len(amounts) < 10:
        raise ValueError(
            "At least 10 transactions are required "
            "for anomaly detection."
        )

    if not np.all(np.isfinite(amounts)):
        raise ValueError(
            "Transaction amounts must be valid numbers."
        )

    if np.any(amounts < 0):
        raise ValueError(
            "Transaction amounts cannot be negative."
        )

    # Convert amounts into a two-dimensional array.
    X = amounts.reshape(-1, 1)

    model = IsolationForest(
        n_estimators=100,
        contamination=0.05,
        random_state=42
    )

    model.fit(X)

    predictions = model.predict(X)

    results = []

    for amount, prediction in zip(amounts, predictions):
        is_anomaly = prediction == -1

        results.append({
            "amount": round(float(amount), 2),
            "currency": "INR",
            "is_anomaly": bool(is_anomaly),
            "status": (
                "Unusual transaction"
                if is_anomaly
                else "Normal transaction"
            )
        })

    return results
