import csv
import io

from datetime import datetime
from decimal import Decimal
from zoneinfo import ZoneInfo

from fastapi import UploadFile, File, HTTPException

from backend.app.models import Transaction, Category
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

import io

from backend.app.core.database import get_db
from backend.app.models import User
from backend.app.api.auth import get_current_user
from backend.app.services.csv_service import export_transactions_csv


router = APIRouter(
    prefix="/transaction-files",
    tags=["Transaction Files"]
)


@router.get("/export")
def export_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    csv_content = export_transactions_csv(
        db,
        current_user.id
    )

    file_stream = io.BytesIO(
        csv_content.encode("utf-8-sig")
    )

    return StreamingResponse(
        file_stream,
        media_type="text/csv",
        headers={
            "Content-Disposition":
                'attachment; filename="fintrack_transactions.csv"'
        }
    )

@router.post("/import")
async def import_transactions(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV file."
        )

    content = await file.read()

    if len(content) > 2 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="CSV file must be smaller than 2 MB."
        )

    try:
        text = content.decode("utf-8-sig")
        reader = csv.DictReader(io.StringIO(text))

        required_columns = {
            "description",
            "amount",
            "transaction_type",
            "transaction_date"
        }

        if not reader.fieldnames or not required_columns.issubset(
            set(reader.fieldnames)
        ):
            raise HTTPException(
                status_code=400,
                detail=(
                    "CSV must contain description, amount, "
                    "transaction_type and transaction_date columns."
                )
            )

        new_transactions = []

        for row_number, row in enumerate(reader, start=2):
            try:
                description = (row.get("description") or "").strip()
                amount = Decimal((row.get("amount") or "").strip())
                transaction_type = (
                    row.get("transaction_type") or ""
                ).strip().upper()

                transaction_date = datetime.fromisoformat(
                    (row.get("transaction_date") or "").strip()
                )

                if transaction_date.tzinfo is None:
                    transaction_date = transaction_date.replace(
                        tzinfo=ZoneInfo("Asia/Kolkata")
                    )

                if not description or amount <= 0:
                    raise ValueError("Invalid description or amount.")

                if transaction_type not in ["INCOME", "EXPENSE"]:
                    raise ValueError("Invalid transaction type.")

                category_value = (
                    row.get("category_id") or ""
                ).strip()

                category_id = (
                    int(category_value)
                    if category_value
                    else None
                )

                if category_id is not None:
                    category = db.query(Category).filter(
                        Category.id == category_id,
                        (
                            (Category.user_id == current_user.id) |
                            (Category.is_system_default.is_(True))
                        )
                    ).first()

                    if not category:
                        raise ValueError("Category not found.")

                    if category.type != transaction_type:
                        raise ValueError(
                            "Category does not match transaction type."
                        )

                payment_method = (
                    row.get("payment_method") or "UPI"
                ).strip()

                notes = (row.get("notes") or "").strip()

                new_transactions.append(
                    Transaction(
                        user_id=current_user.id,
                        category_id=category_id,
                        amount=amount,
                        transaction_type=transaction_type,
                        description=description,
                        payment_method=payment_method,
                        transaction_date=transaction_date,
                        notes=notes or None,
                        is_recurring=False,
                        is_anomaly=False,
                        is_ml_predicted_category=False,
                        user_confirmed=True
                    )
                )

            except Exception as error:
                raise HTTPException(
                    status_code=400,
                    detail=f"Invalid data in CSV row {row_number}: {error}"
                )

        if not new_transactions:
            raise HTTPException(
                status_code=400,
                detail="The CSV file contains no transactions."
            )

        db.add_all(new_transactions)
        db.commit()

        return {
            "message": "Transactions imported successfully.",
            "imported_count": len(new_transactions)
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Unable to process the CSV file."
        )
