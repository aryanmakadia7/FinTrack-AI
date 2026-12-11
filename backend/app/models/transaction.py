from sqlalchemy import Column, Integer, String, Numeric, DateTime, ForeignKey, Text, Boolean, Index
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from backend.app.core.database import Base

class Transaction(Base):
    __tablename__ = "transactions"
    __table_args__ = (
    Index(
        "ix_transactions_user_date",
        "user_id",
        "transaction_date"
    ),
    Index(
        "ix_transactions_user_type_date",
        "user_id",
        "transaction_type",
        "transaction_date"
    ),
)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)

    # Precise ₹ Indian Rupee storage (up to 12 digits, 2 decimal places: e.g. ₹9,99,99,99,999.99)
    amount = Column(Numeric(precision=14, scale=2), nullable=False)
    transaction_type = Column(String(20), nullable=False)  # "INCOME" or "EXPENSE"
    description = Column(String(255), nullable=False)

    # Supported Indian methods: "UPI", "Cash", "Debit Card", "Credit Card", "Net Banking", "Bank Transfer", "Wallet"
    payment_method = Column(String(50), default="UPI", nullable=False)

    transaction_date = Column(DateTime(timezone=True), nullable=False, index=True)
    notes = Column(Text, nullable=True)

    # ML & Anomaly tags
    is_recurring = Column(Boolean, default=False)
    is_anomaly = Column(Boolean, default=False)
    is_ml_predicted_category = Column(Boolean, default=False)
    user_confirmed = Column(Boolean, default=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    owner = relationship("User", back_populates="transactions")
    category_rel = relationship("Category", back_populates="transactions")
