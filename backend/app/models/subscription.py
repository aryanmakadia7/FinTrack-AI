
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


class Subscription(Base):

    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    name = Column(
        String(100),
        nullable=False
    )

    amount = Column(
        Numeric(precision=14, scale=2),
        nullable=False
    )

    billing_cycle = Column(
        String(20),
        nullable=False
    )

    start_date = Column(
        DateTime(timezone=True),
        nullable=False
    )

    next_billing_date = Column(
        DateTime(timezone=True),
        nullable=False
    )

    category = Column(
        String(100),
        nullable=True
    )

    payment_method = Column(
        String(50),
        default="UPI",
        nullable=False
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
