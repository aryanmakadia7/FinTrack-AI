
from backend.app.core.database import SessionLocal
from backend.app.models.category import Category


DEFAULT_CATEGORIES = [
    # Expense categories
    {
        "name": "Food",
        "type": "EXPENSE",
        "icon": "utensils",
        "color": "#F97316",
    },
    {
        "name": "Transportation",
        "type": "EXPENSE",
        "icon": "car",
        "color": "#3B82F6",
    },
    {
        "name": "Shopping",
        "type": "EXPENSE",
        "icon": "shopping-bag",
        "color": "#A855F7",
    },
    {
        "name": "Bills & Utilities",
        "type": "EXPENSE",
        "icon": "receipt",
        "color": "#EAB308",
    },
    {
        "name": "Entertainment",
        "type": "EXPENSE",
        "icon": "film",
        "color": "#EC4899",
    },
    {
        "name": "Healthcare",
        "type": "EXPENSE",
        "icon": "heart-pulse",
        "color": "#EF4444",
    },
    {
        "name": "Education",
        "type": "EXPENSE",
        "icon": "graduation-cap",
        "color": "#06B6D4",
    },
    {
        "name": "Groceries",
        "type": "EXPENSE",
        "icon": "shopping-basket",
        "color": "#22C55E",
    },
    {
        "name": "Rent",
        "type": "EXPENSE",
        "icon": "house",
        "color": "#8B5CF6",
    },
    {
        "name": "Travel",
        "type": "EXPENSE",
        "icon": "plane",
        "color": "#0EA5E9",
    },
    {
        "name": "Personal Care",
        "type": "EXPENSE",
        "icon": "user",
        "color": "#D946EF",
    },
    {
        "name": "Other",
        "type": "EXPENSE",
        "icon": "circle-ellipsis",
        "color": "#64748B",
    },

    # Income categories
    {
        "name": "Salary",
        "type": "INCOME",
        "icon": "wallet",
        "color": "#16A34A",
    },
    {
        "name": "Freelance",
        "type": "INCOME",
        "icon": "laptop",
        "color": "#2563EB",
    },
    {
        "name": "Business",
        "type": "INCOME",
        "icon": "briefcase-business",
        "color": "#7C3AED",
    },
    {
        "name": "Investment",
        "type": "INCOME",
        "icon": "chart-no-axes-combined",
        "color": "#0891B2",
    },
    {
        "name": "Gift",
        "type": "INCOME",
        "icon": "gift",
        "color": "#DB2777",
    },
    {
        "name": "Other",
        "type": "INCOME",
        "icon": "circle-ellipsis",
        "color": "#64748B",
    },
]


def seed_categories():
    db = SessionLocal()

    try:
        added_count = 0

        for item in DEFAULT_CATEGORIES:
            existing = db.query(Category).filter(
                Category.name == item["name"],
                Category.type == item["type"],
                Category.is_system_default == True,
                Category.user_id.is_(None),
            ).first()

            if existing:
                continue

            category = Category(
                name=item["name"],
                type=item["type"],
                icon=item["icon"],
                color=item["color"],
                is_system_default=True,
                user_id=None,
            )

            db.add(category)
            added_count += 1

        db.commit()

        print(f"Category seeding completed.")
        print(f"New categories added: {added_count}")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    seed_categories()
