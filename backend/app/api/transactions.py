
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from decimal import Decimal

from backend.app.core.database import get_db
from backend.app.models import Transaction, Category, User
from backend.app.api.auth import get_current_user


router = APIRouter(
    prefix="/transactions",
    tags=["Transactions"]
)


# ----------------------------------------
# REQUEST MODEL
# ----------------------------------------

class TransactionCreate(BaseModel):
    category_id: Optional[int] = None

    amount: Decimal = Field(gt=0)

    transaction_type: str

    description: str = Field(min_length=1, max_length=255)

    payment_method: str = "UPI"

    transaction_date: datetime

    notes: Optional[str] = None


# ----------------------------------------
# CREATE TRANSACTION
# ----------------------------------------

@router.post("/")
def create_transaction(
    transaction_data: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    transaction_type = transaction_data.transaction_type.strip().upper()

    if transaction_type not in ["INCOME", "EXPENSE"]:
        raise HTTPException(
            status_code=400,
            detail="Transaction type must be INCOME or EXPENSE"
        )

    # Validate category if one is provided
    if transaction_data.category_id is not None:

        category = db.query(Category).filter(
            Category.id == transaction_data.category_id,
            Category.type == transaction_type,
            (
                (Category.user_id == None) |
                (Category.user_id == current_user.id)
            )
        ).first()

        if not category:
            raise HTTPException(
                status_code=404,
                detail="Category not found or does not match transaction type"
            )

    # Create transaction for the logged-in user
    new_transaction = Transaction(
        user_id=current_user.id,
        category_id=transaction_data.category_id,
        amount=transaction_data.amount,
        transaction_type=transaction_type,
        description=transaction_data.description.strip(),
        payment_method=transaction_data.payment_method.strip(),
        transaction_date=transaction_data.transaction_date,
        notes=transaction_data.notes
    )

    try:
        db.add(new_transaction)
        db.commit()
        db.refresh(new_transaction)

        return {
            "message": "Transaction created successfully!",
            "transaction": {
                "id": new_transaction.id,
                "amount": new_transaction.amount,
                "transaction_type": new_transaction.transaction_type,
                "description": new_transaction.description,
                "category_id": new_transaction.category_id,
                "payment_method": new_transaction.payment_method,
                "transaction_date": new_transaction.transaction_date,
                "notes": new_transaction.notes
            }
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Could not create transaction"
        )


# ----------------------------------------
# GET ALL USER TRANSACTIONS
# ----------------------------------------


@router.get("/")
def get_transactions(
    transaction_type: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
    sort_by: str = "transaction_date",
    sort_order: str = "desc",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Validate pagination
    if page < 1:
        raise HTTPException(
            status_code=400,
            detail="Page must be at least 1"
        )

    if page_size < 1 or page_size > 100:
        raise HTTPException(
            status_code=400,
            detail="Page size must be between 1 and 100"
        )

    # Allow only approved sorting columns
    allowed_sort_columns = {
        "transaction_date": Transaction.transaction_date,
        "amount": Transaction.amount,
        "created_at": Transaction.created_at,
        "description": Transaction.description,
    }

    if sort_by not in allowed_sort_columns:
        raise HTTPException(
            status_code=400,
            detail="Invalid sorting field"
        )

    if sort_order.lower() not in ["asc", "desc"]:
        raise HTTPException(
            status_code=400,
            detail="Sort order must be asc or desc"
        )

    # Get only the logged-in user's transactions
    query = db.query(Transaction).filter(
        Transaction.user_id == current_user.id
    )

    # Optional income/expense filter
    if transaction_type:
        transaction_type = transaction_type.upper()

        if transaction_type not in ["INCOME", "EXPENSE"]:
            raise HTTPException(
                status_code=400,
                detail="Transaction type must be INCOME or EXPENSE"
            )

        query = query.filter(
            Transaction.transaction_type == transaction_type
        )

    # Count matching transactions before pagination
    total_transactions = query.count()

    # Apply sorting
    sort_column = allowed_sort_columns[sort_by]

    if sort_order.lower() == "asc":
        query = query.order_by(sort_column.asc())
    else:
        query = query.order_by(sort_column.desc())

    # Apply pagination
    transactions = query.offset(
        (page - 1) * page_size
    ).limit(page_size).all()

    # Prepare response
    transaction_data = []

    for transaction in transactions:
        transaction_data.append({
            "id": transaction.id,
            "amount": float(transaction.amount),
            "transaction_type": transaction.transaction_type,
            "description": transaction.description,
            "category_id": transaction.category_id,
            "payment_method": transaction.payment_method,
            "transaction_date": transaction.transaction_date,
            "notes": transaction.notes,
        })

    return {
        "total_transactions": total_transactions,
        "page": page,
        "page_size": page_size,
        "total_pages": (
            (total_transactions + page_size - 1) // page_size
        ),
        "transactions": transaction_data,
    }

# ----------------------------------------
# DELETE TRANSACTION
# ----------------------------------------

@router.delete("/{transaction_id}")
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id,
        Transaction.user_id == current_user.id
    ).first()

    if not transaction:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    try:
        db.delete(transaction)
        db.commit()

        return {
            "message": "Transaction deleted successfully!"
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Could not delete transaction"
        )


from pydantic import BaseModel, Field
from decimal import Decimal
from datetime import datetime
from typing import Optional


class TransactionUpdate(BaseModel):
    amount: Optional[Decimal] = Field(default=None, gt=0)
    transaction_type: Optional[str] = None
    description: Optional[str] = Field(default=None, min_length=2, max_length=255)
    payment_method: Optional[str] = None
    transaction_date: Optional[datetime] = None
    category_id: Optional[int] = None
    notes: Optional[str] = None


@router.patch("/{transaction_id}")
def update_transaction(
    transaction_id: int,
    update_data: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id,
        Transaction.user_id == current_user.id
    ).first()

    if not transaction:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found."
        )

    data = update_data.model_dump(exclude_unset=True)

    if "transaction_type" in data:
        if data["transaction_type"] not in ["INCOME", "EXPENSE"]:
            raise HTTPException(
                status_code=400,
                detail="Transaction type must be INCOME or EXPENSE."
            )

    if "category_id" in data and data["category_id"] is not None:
        category = db.query(Category).filter(
            Category.id == data["category_id"],
            (
                (Category.user_id == current_user.id) |
                (Category.is_system_default.is_(True))
            )
        ).first()

        if not category:
            raise HTTPException(
                status_code=404,
                detail="Category not found."
            )

        expected_type = data.get(
            "transaction_type",
            transaction.transaction_type
        )

        if category.type != expected_type:
            raise HTTPException(
                status_code=400,
                detail="Category type does not match transaction type."
            )

    for key, value in data.items():
        setattr(transaction, key, value)

    # Validate the existing category if the transaction type
    # changes but the category is not changed.
    if (
        "transaction_type" in data
        and "category_id" not in data
        and transaction.category_rel is not None
        and transaction.category_rel.type != transaction.transaction_type
    ):
        raise HTTPException(
            status_code=400,
            detail="The existing category does not match the new transaction type."
        )

    try:
        db.commit()
        db.refresh(transaction)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update transaction."
        )

    return {
        "message": "Transaction updated successfully.",
        "transaction": {
            "id": transaction.id,
            "amount": float(transaction.amount),
            "transaction_type": transaction.transaction_type,
            "description": transaction.description,
            "payment_method": transaction.payment_method,
            "transaction_date": transaction.transaction_date,
            "category_id": transaction.category_id,
            "notes": transaction.notes
        }
    }


from datetime import date, time, timedelta
from zoneinfo import ZoneInfo


@router.get("/filter/by-date")
def filter_transactions_by_date(
    start_date: date,
    end_date: date,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if start_date > end_date:
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date."
        )

    timezone = ZoneInfo("Asia/Kolkata")

    start_datetime = datetime.combine(
        start_date,
        time.min,
        tzinfo=timezone
    )

    end_datetime = datetime.combine(
        end_date + timedelta(days=1),
        time.min,
        tzinfo=timezone
    )

    transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.transaction_date >= start_datetime,
        Transaction.transaction_date < end_datetime
    ).order_by(
        Transaction.transaction_date.desc()
    ).all()

    return {
        "start_date": start_date,
        "end_date": end_date,
        "total_transactions": len(transactions),
        "transactions": [
            {
                "id": item.id,
                "amount": float(item.amount),
                "transaction_type": item.transaction_type,
                "description": item.description,
                "category_id": item.category_id,
                "transaction_date": item.transaction_date,
                "payment_method": item.payment_method
            }
            for item in transactions
        ]
    }


@router.get("/search")
def search_transactions(
    keyword: str = "",
    transaction_type: str | None = None,
    payment_method: str | None = None,
    min_amount: Decimal | None = None,
    max_amount: Decimal | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Transaction).filter(
        Transaction.user_id == current_user.id
    )

    if keyword.strip():
        query = query.filter(
            Transaction.description.ilike(
                f"%{keyword.strip()}%"
            )
        )

    if transaction_type:
        transaction_type = transaction_type.upper()

        if transaction_type not in ["INCOME", "EXPENSE"]:
            raise HTTPException(
                status_code=400,
                detail="Transaction type must be INCOME or EXPENSE."
            )

        query = query.filter(
            Transaction.transaction_type == transaction_type
        )

    if payment_method:
        query = query.filter(
            Transaction.payment_method.ilike(
                f"%{payment_method.strip()}%"
            )
        )

    if min_amount is not None:
        if min_amount < 0:
            raise HTTPException(
                status_code=400,
                detail="Minimum amount cannot be negative."
            )

        query = query.filter(
            Transaction.amount >= min_amount
        )

    if max_amount is not None:
        if max_amount < 0:
            raise HTTPException(
                status_code=400,
                detail="Maximum amount cannot be negative."
            )

        query = query.filter(
            Transaction.amount <= max_amount
        )

    if (
        min_amount is not None
        and max_amount is not None
        and min_amount > max_amount
    ):
        raise HTTPException(
            status_code=400,
            detail="Minimum amount cannot exceed maximum amount."
        )

    results = query.order_by(
        Transaction.transaction_date.desc()
    ).limit(200).all()

    return {
        "total": len(results),
        "transactions": [
            {
                "id": item.id,
                "description": item.description,
                "amount": float(item.amount),
                "transaction_type": item.transaction_type,
                "payment_method": item.payment_method,
                "category_id": item.category_id,
                "transaction_date": item.transaction_date
            }
            for item in results
        ]
    }
