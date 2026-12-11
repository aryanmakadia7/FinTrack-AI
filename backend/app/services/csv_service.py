
import csv
import io

from sqlalchemy.orm import Session

from backend.app.models import Transaction


def export_transactions_csv(
    db: Session,
    user_id: int
):
    transactions = db.query(Transaction).filter(
        Transaction.user_id == user_id
    ).order_by(
        Transaction.transaction_date.desc()
    ).all()

    output = io.StringIO()
    writer = csv.writer(output)

    writer.writerow([
        "id",
        "description",
        "amount",
        "transaction_type",
        "payment_method",
        "category_id",
        "transaction_date",
        "notes"
    ])

    for item in transactions:
        writer.writerow([
            item.id,
            item.description,
            item.amount,
            item.transaction_type,
            item.payment_method,
            item.category_id,
            item.transaction_date.isoformat(),
            item.notes or ""
        ])

    return output.getvalue()
