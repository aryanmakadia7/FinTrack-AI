
from sqlalchemy import (
    Column,
    Integer,
    String,
    Numeric,
    DateTime,
    ForeignKey,
    Boolean
)
from sqlalchemy.sql import func

from backend.app.core.database import Base


class RecurringTransaction(Base):

    __tablename__ = "recurring_transactions"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    category_id = Column(
        Integer,
        ForeignKey("categories.id"),
        nullable=True
    )

    amount = Column(
        Numeric(precision=14, scale=2),
        nullable=False
    )

    transaction_type = Column(
        String(20),
        nullable=False
    )

    description = Column(
        String(255),
        nullable=False
    )

    payment_method = Column(
        String(50),
        default="UPI",
        nullable=False
    )

    frequency = Column(
        String(20),
        nullable=False
    )

    next_due_date = Column(
        DateTime(timezone=True),
        nullable=False
    )

    end_date = Column(
        DateTime(timezone=True),
        nullable=True
    )

    is_active = Column(
        Boolean,
        default=True,
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
