
import numpy as np

from sklearn.ensemble import RandomForestRegressor


def predict_next_month_expense(monthly_expenses):
    """
    Predict next month's expenses using historical
    monthly expense amounts.

    monthly_expenses should contain expenses in
    chronological order, from oldest to newest.
    """

    expenses = np.array(
        monthly_expenses,
        dtype=float
    )

    if len(expenses) < 6:
        raise ValueError(
            "At least 6 months of expense data is required."
        )

    if not np.all(np.isfinite(expenses)):
        raise ValueError(
            "Expense values must be valid numbers."
        )

    if np.any(expenses < 0):
        raise ValueError(
            "Expense values cannot be negative."
        )

    # Create training data using the previous
    # three months to predict the next month.
    X = []
    y = []

    for i in range(3, len(expenses)):
        X.append([
            expenses[i - 3],
            expenses[i - 2],
            expenses[i - 1]
        ])

        y.append(expenses[i])

    X = np.array(X)
    y = np.array(y)

    model = RandomForestRegressor(
        n_estimators=100,
        random_state=42
    )

    model.fit(X, y)

    latest_three_months = expenses[-3:].reshape(1, -1)

    prediction = model.predict(latest_three_months)[0]

    return {
        "predicted_expense": round(max(float(prediction), 0), 2),
        "currency": "INR",
        "based_on_months": len(expenses)
    }
