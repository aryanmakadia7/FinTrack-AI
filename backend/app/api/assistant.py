
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.api.auth import get_current_user
from backend.app.models import User
from backend.app.schemas.assistant import ChatRequest, ChatResponse
from backend.app.services.assistant_service import answer_financial_question


router = APIRouter(
    prefix="/assistant",
    tags=["AI Assistant"],
)


def get_suggestions(question: str):
    text = question.lower()

    if any(word in text for word in [
        "budget",
        "limit",
        "spend",
    ]):
        return [
            "Show my budget status",
            "Which category has the highest spending?",
            "How can I reduce my expenses?",
        ]

    if any(word in text for word in [
        "goal",
        "saving",
        "savings",
    ]):
        return [
            "Show my savings goals",
            "What is my savings rate?",
            "How can I save more money?",
        ]

    if any(word in text for word in [
        "category",
        "categories",
        "highest",
    ]):
        return [
            "Show my monthly financial summary",
            "Show my recent transactions",
            "Compare my expenses with last month",
        ]

    if any(word in text for word in [
        "compare",
        "last month",
        "previous month",
    ]):
        return [
            "Show my monthly financial summary",
            "Show my budget status",
            "Which category has the highest spending?",
        ]

    return [
        "Show my monthly financial summary",
        "Show my budget status",
        "Show my savings goals",
        "Compare my expenses with last month",
    ]


@router.post(
    "/chat",
    response_model=ChatResponse,
)
def chat_with_assistant(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    question = request.question.strip()

    answer = answer_financial_question(
        question=question,
        db=db,
        user_id=current_user.id,
    )

    suggestions = get_suggestions(question)

    return ChatResponse(
        answer=answer,
        suggestions=suggestions,
    )
