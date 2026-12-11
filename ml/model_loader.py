
from pathlib import Path
import joblib

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "category_classifier.joblib"

_category_model = None


def get_category_model():
    global _category_model

    if _category_model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                "Category model is not trained yet. "
                "Train it using: "
                "python -m ml.train_category_model"
            )

        _category_model = joblib.load(MODEL_PATH)

    return _category_model
