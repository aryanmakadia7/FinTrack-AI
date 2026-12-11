from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from backend.app.core.database import Base

class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    type = Column(String(20), nullable=False)  # "INCOME" or "EXPENSE"
    icon = Column(String(50), nullable=True)
    color = Column(String(20), nullable=True)
    is_system_default = Column(Boolean, default=False)

    # Nullable user_id allows global Indian system default categories
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    transactions = relationship("Transaction", back_populates="category_rel")
    budgets = relationship("Budget", back_populates="category_rel")
