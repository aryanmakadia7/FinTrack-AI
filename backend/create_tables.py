
from backend.app.core.database import Base, engine

from backend.app.models import (
    User,
    Category,
    Transaction,
    Budget,
    SavingsGoal,
    RecurringTransaction,
    Subscription,
    Notification
)

print("Creating database tables...")

Base.metadata.create_all(bind=engine)

print("All database tables created successfully!")
