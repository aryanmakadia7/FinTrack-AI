
from ml.model_loader import get_category_model
from ml.expense_prediction import predict_next_month_expense
from ml.anomaly_detection import detect_anomalies


def predict_category(description: str):
    model = get_category_model()

    prediction = model.predict([description])[0]

    confidence = 0.0

    if hasattr(model, "predict_proba"):
        probabilities = model.predict_proba([description])[0]
        confidence = float(max(probabilities))

    return {
        "predicted_category": str(prediction),
        "confidence_percentage": round(confidence * 100, 2),
        "needs_user_confirmation": confidence < 0.60
    }


def predict_expenses(monthly_expenses: list):
    return predict_next_month_expense(monthly_expenses)


def check_transaction_anomaly(
    historical_amounts: list,
    new_amount: float
):
    amounts = historical_amounts + [new_amount]

    results = detect_anomalies(amounts)

    # The final result represents the new transaction.
    return results[-1]
