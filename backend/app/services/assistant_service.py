
import calendar
from datetime import datetime
from decimal import Decimal
from zoneinfo import ZoneInfo

from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.app.models import (
    Transaction,
    Budget,
    SavingsGoal,
    Category,
)


TIMEZONE = ZoneInfo("Asia/Kolkata")


def get_today():
    """Return today's date using the Indian timezone."""
    return datetime.now(TIMEZONE).date()


def get_monthly_summary(db: Session, user_id: int):
    today = get_today()

    income = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .filter(
            Transaction.user_id == user_id,
            Transaction.transaction_type == "INCOME",
            func.extract("month", Transaction.transaction_date) == today.month,
            func.extract("year", Transaction.transaction_date) == today.year,
        )
        .scalar()
    )

    expenses = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .filter(
            Transaction.user_id == user_id,
            Transaction.transaction_type == "EXPENSE",
            func.extract("month", Transaction.transaction_date) == today.month,
            func.extract("year", Transaction.transaction_date) == today.year,
        )
        .scalar()
    )

    income = Decimal(str(income))
    expenses = Decimal(str(expenses))

    return {
        "income": income,
        "expenses": expenses,
        "balance": income - expenses,
        "month": calendar.month_name[today.month],
        "year": today.year,
    }


def get_monthly_expense_comparison(db: Session, user_id: int):
    today = get_today()

    current_month = today.month
    current_year = today.year

    if current_month == 1:
        previous_month = 12
        previous_year = current_year - 1
    else:
        previous_month = current_month - 1
        previous_year = current_year

    def get_expenses(month, year):
        total = (
            db.query(func.coalesce(func.sum(Transaction.amount), 0))
            .filter(
                Transaction.user_id == user_id,
                Transaction.transaction_type == "EXPENSE",
                func.extract("month", Transaction.transaction_date) == month,
                func.extract("year", Transaction.transaction_date) == year,
            )
            .scalar()
        )

        return Decimal(str(total))

    current = get_expenses(current_month, current_year)
    previous = get_expenses(previous_month, previous_year)

    difference = current - previous

    if previous > 0:
        percentage = float((difference / previous) * 100)
    else:
        percentage = None

    return {
        "current_month": current,
        "previous_month": previous,
        "difference": difference,
        "percentage": percentage,
        "current_month_name": calendar.month_name[current_month],
        "previous_month_name": calendar.month_name[previous_month],
    }


def calculate_savings_rate(summary):
    income = summary["income"]
    expenses = summary["expenses"]

    if income <= 0:
        return 0

    savings_rate = ((income - expenses) / income) * 100

    return round(float(savings_rate), 2)


def get_top_spending_categories(db: Session, user_id: int):
    today = get_today()

    results = (
        db.query(
            Category.name,
            func.sum(Transaction.amount).label("total"),
        )
        .join(Category, Transaction.category_id == Category.id)
        .filter(
            Transaction.user_id == user_id,
            Transaction.transaction_type == "EXPENSE",
            func.extract("month", Transaction.transaction_date) == today.month,
            func.extract("year", Transaction.transaction_date) == today.year,
        )
        .group_by(Category.name)
        .order_by(func.sum(Transaction.amount).desc())
        .limit(5)
        .all()
    )

    return [
        {
            "category": name,
            "amount": float(total),
        }
        for name, total in results
    ]


def get_recent_transactions(db: Session, user_id: int):
    transactions = (
        db.query(Transaction, Category.name)
        .outerjoin(Category, Transaction.category_id == Category.id)
        .filter(Transaction.user_id == user_id)
        .order_by(
            Transaction.transaction_date.desc(),
            Transaction.id.desc(),
        )
        .limit(10)
        .all()
    )

    return [
        {
            "description": transaction.description,
            "amount": float(transaction.amount),
            "type": transaction.transaction_type,
            "category": category_name or "Uncategorized",
            "payment_method": transaction.payment_method or "Not specified",
            "date": transaction.transaction_date.isoformat(),
        }
        for transaction, category_name in transactions
    ]


def get_budget_summary(db: Session, user_id: int):
    today = get_today()

    budgets = (
        db.query(Budget, Category.name)
        .outerjoin(Category, Budget.category_id == Category.id)
        .filter(
            Budget.user_id == user_id,
            Budget.month == today.month,
            Budget.year == today.year,
        )
        .all()
    )

    result = []

    for budget, category_name in budgets:
        spent = (
            db.query(func.coalesce(func.sum(Transaction.amount), 0))
            .filter(
                Transaction.user_id == user_id,
                Transaction.category_id == budget.category_id,
                Transaction.transaction_type == "EXPENSE",
                func.extract("month", Transaction.transaction_date) == today.month,
                func.extract("year", Transaction.transaction_date) == today.year,
            )
            .scalar()
        )

        limit = Decimal(str(budget.monthly_limit))
        spent = Decimal(str(spent))

        result.append({
            "category": category_name or "Uncategorized",
            "limit": float(limit),
            "spent": float(spent),
            "remaining": float(limit - spent),
            "percentage": (
                round(float(spent / limit * 100), 2)
                if limit > 0
                else 0
            ),
        })

    return result


def get_savings_goals(db: Session, user_id: int):
    goals = (
        db.query(SavingsGoal)
        .filter(SavingsGoal.user_id == user_id)
        .all()
    )

    return [
        {
            "name": goal.name,
            "target": float(goal.target_amount),
            "saved": float(goal.current_amount),
            "remaining": float(
                goal.target_amount - goal.current_amount
            ),
        }
        for goal in goals
    ]


def generate_spending_recommendations(db: Session, user_id: int):
    budgets = get_budget_summary(db, user_id)

    recommendations = []

    if not budgets:
        return [
            "Create monthly budgets to monitor your spending."
        ]

    for budget in budgets:
        percentage = budget["percentage"]

        if percentage >= 100:
            recommendations.append(
                f"You have exceeded your {budget['category']} budget. "
                "Consider reducing spending in this category."
            )

        elif percentage >= 80:
            recommendations.append(
                f"You have used {percentage}% of your "
                f"{budget['category']} budget. "
                "Keep an eye on your remaining limit."
            )

    if not recommendations:
        recommendations.append(
            "Your current budgets are within their limits. "
            "Continue tracking your spending."
        )

    return recommendations


def answer_financial_question(
    question: str,
    db: Session,
    user_id: int,
):
    text = " ".join(question.lower().strip().split())

    # 1. Monthly expense comparison
    comparison_keywords = [
        "compare",
        "comparison",
        "last month",
        "previous month",
        "increased",
        "decreased",
        "expense difference",
        "spending difference",
    ]

    if any(word in text for word in comparison_keywords):
        comparison = get_monthly_expense_comparison(db, user_id)

        current = comparison["current_month"]
        previous = comparison["previous_month"]
        difference = comparison["difference"]
        percentage = comparison["percentage"]

        if difference > 0:
            message = "Your expenses increased."
        elif difference < 0:
            message = "Your expenses decreased."
        else:
            message = "Your expenses remained the same."

        if percentage is None:
            percentage_text = (
                "There were no expenses in the previous month, "
                "so a percentage comparison is unavailable."
            )
        else:
            percentage_text = (
                f"Percentage change: {abs(percentage):.2f}%."
            )

        return (
            f"Expense comparison:\n"
            f"{comparison['previous_month_name']} expenses: "
            f"₹{previous:,.2f}\n"
            f"{comparison['current_month_name']} expenses: "
            f"₹{current:,.2f}\n"
            f"Difference: ₹{abs(difference):,.2f}\n"
            f"{message}\n"
            f"{percentage_text}\n\n"
            "Note: This compares the current month's spending so far "
            "with the entire previous month."
        )

    # 2. Greetings
    greetings = [
        "hello",
        "hi",
        "hey",
        "good morning",
        "good afternoon",
        "good evening",
    ]

    cleaned_text = text.strip(" .,!?")

    if cleaned_text in greetings:
        return (
            "Hello! Welcome to FinTrack AI. "
            "I can help you understand your finances, "
            "track expenses, review budgets and monitor savings goals."
        )

    # 3. Help
    if "help" in text or "what can you do" in text:
        return (
            "I can help you with:\n"
            "1. Monthly income and expenses\n"
            "2. Highest spending categories\n"
            "3. Budget usage and remaining limits\n"
            "4. Savings goal progress\n"
            "5. Recent transactions\n"
            "6. Monthly savings rate\n"
            "7. Expense comparisons\n"
            "8. Spending recommendations\n\n"
            "Ask me a question about any of these topics."
        )

    # 4. Spending recommendations
    recommendation_keywords = [
        "recommend",
        "recommendation",
        "suggest",
        "suggestion",
        "advice",
        "how can i save",
        "how to save",
        "reduce spending",
        "reduce expenses",
        "improve my savings",
        "cut expenses",
        "save more money",
    ]

    if any(word in text for word in recommendation_keywords):
        recommendations = generate_spending_recommendations(
            db,
            user_id,
        )

        return (
            "Here are your spending recommendations:\n"
            + "\n".join(
                f"{index}. {item}"
                for index, item in enumerate(recommendations, start=1)
            )
        )

    # 5. Budget information
    if any(word in text for word in [
        "budget",
        "limit",
        "over budget",
    ]):
        budgets = get_budget_summary(db, user_id)

        if not budgets:
            return "You haven't created any budgets for this month yet."

        lines = []

        for item in budgets:
            status = (
                "Over budget"
                if item["spent"] > item["limit"]
                else "Within budget"
            )

            lines.append(
                f"{item['category']}: "
                f"₹{item['spent']:,.2f} spent out of "
                f"₹{item['limit']:,.2f}. "
                f"Remaining: ₹{item['remaining']:,.2f}. "
                f"Usage: {item['percentage']}%. "
                f"Status: {status}."
            )

        return "Your budget summary:\n" + "\n".join(lines)

    # 6. Savings rate
    if "savings rate" in text or "saving rate" in text:
        summary = get_monthly_summary(db, user_id)
        savings_rate = calculate_savings_rate(summary)

        return (
            f"Your savings rate for {summary['month']} "
            f"{summary['year']} is {savings_rate}%.\n"
            f"Income: ₹{summary['income']:,.2f}\n"
            f"Expenses: ₹{summary['expenses']:,.2f}\n"
            f"Remaining balance: ₹{summary['balance']:,.2f}"
        )

    # 7. Savings goals
    if any(word in text for word in [
        "goal",
        "saving goal",
        "savings goal",
        "savings target",
    ]):
        goals = get_savings_goals(db, user_id)

        if not goals:
            return "You haven't created any savings goals yet."

        lines = [
            f"{goal['name']}: ₹{goal['saved']:,.2f} saved "
            f"out of ₹{goal['target']:,.2f}. "
            f"Remaining: ₹{goal['remaining']:,.2f}"
            for goal in goals
        ]

        return "Your savings goals:\n" + "\n".join(lines)

    # 8. Top spending categories
    if any(word in text for word in [
        "category",
        "categories",
        "where",
        "highest",
        "most",
        "top spending",
    ]):
        categories = get_top_spending_categories(db, user_id)

        if not categories:
            return (
                "You don't have any expense records "
                "for this month yet."
            )

        lines = [
            f"{item['category']}: ₹{item['amount']:,.2f}"
            for item in categories
        ]

        return (
            "Your top spending categories this month:\n"
            + "\n".join(lines)
        )

    # 9. Recent transactions
    if any(word in text for word in [
        "recent",
        "latest",
        "transaction",
        "transactions",
    ]):
        transactions = get_recent_transactions(db, user_id)

        if not transactions:
            return "You don't have any transactions yet."

        lines = [
            (
                f"{item['description']}: ₹{item['amount']:,.2f} "
                f"({item['type']}) | "
                f"Category: {item['category']} | "
                f"Payment: {item['payment_method']} | "
                f"Date: {item['date'][:10]}"
            )
            for item in transactions
        ]

        return (
            "Your recent transactions:\n"
            + "\n".join(lines)
        )

    # 10. General monthly financial summary
    if any(word in text for word in [
        "income",
        "expense",
        "expenses",
        "spending",
        "spent",
        "balance",
        "money",
        "financial summary",
        "monthly summary",
        "how much",
    ]):
        summary = get_monthly_summary(db, user_id)
        savings_rate = calculate_savings_rate(summary)

        return (
            f"Your financial summary for "
            f"{summary['month']} {summary['year']}:\n"
            f"Income: ₹{summary['income']:,.2f}\n"
            f"Expenses: ₹{summary['expenses']:,.2f}\n"
            f"Remaining balance: ₹{summary['balance']:,.2f}\n"
            f"Savings rate: {savings_rate}%"
        )

    # 11. Default response
    return (
        "I can help you understand your finances. "
        "Try asking about your monthly expenses, income, "
        "top spending categories, budgets, savings goals, "
        "expense comparisons, spending recommendations, "
        "or recent transactions."
    )
