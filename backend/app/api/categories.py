
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Optional

from backend.app.core.database import get_db
from backend.app.models import Category, User
from backend.app.api.auth import get_current_user


router = APIRouter(
    prefix="/categories",
    tags=["Categories"]
)


class CategoryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    type: str
    icon: Optional[str] = None
    color: Optional[str] = None


# ----------------------------------------
# GET SYSTEM AND PERSONAL CATEGORIES
# ----------------------------------------

@router.get("/")
def get_categories(
    category_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    query = db.query(Category).filter(
        (Category.is_system_default == True) |
        (Category.user_id == current_user.id)
    )

    if category_type:
        category_type = category_type.strip().upper()

        if category_type not in ["INCOME", "EXPENSE"]:
            raise HTTPException(
                status_code=400,
                detail="Category type must be INCOME or EXPENSE"
            )

        query = query.filter(Category.type == category_type)

    categories = query.order_by(Category.name.asc()).all()

    return {
        "total_categories": len(categories),
        "categories": [
            {
                "id": category.id,
                "name": category.name,
                "type": category.type,
                "icon": category.icon,
                "color": category.color,
                "is_system_default": category.is_system_default
            }
            for category in categories
        ]
    }


# ----------------------------------------
# CREATE PERSONAL CATEGORY
# ----------------------------------------

@router.post("/")
def create_category(
    category_data: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    category_type = category_data.type.strip().upper()

    if category_type not in ["INCOME", "EXPENSE"]:
        raise HTTPException(
            status_code=400,
            detail="Category type must be INCOME or EXPENSE"
        )

    name = category_data.name.strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Category name cannot be empty"
        )

    existing_category = db.query(Category).filter(
        Category.user_id == current_user.id,
        Category.name.ilike(name),
        Category.type == category_type
    ).first()

    if existing_category:
        raise HTTPException(
            status_code=400,
            detail="You already have this category"
        )

    new_category = Category(
        name=name,
        type=category_type,
        icon=category_data.icon,
        color=category_data.color,
        is_system_default=False,
        user_id=current_user.id
    )

    try:
        db.add(new_category)
        db.commit()
        db.refresh(new_category)

        return {
            "message": "Category created successfully!",
            "category": {
                "id": new_category.id,
                "name": new_category.name,
                "type": new_category.type,
                "icon": new_category.icon,
                "color": new_category.color
            }
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not create category"
        )


# ----------------------------------------
# DELETE PERSONAL CATEGORY
# ----------------------------------------

@router.delete("/{category_id}")
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    category = db.query(Category).filter(
        Category.id == category_id,
        Category.user_id == current_user.id,
        Category.is_system_default == False
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Personal category not found"
        )

    # Do not delete a category that is already used
    if category.transactions:
        raise HTTPException(
            status_code=400,
            detail="This category is being used by transactions"
        )

    if category.budgets:
        raise HTTPException(
            status_code=400,
            detail="Delete its associated budgets before deleting this category"
        )

    try:
        db.delete(category)
        db.commit()

        return {
            "message": "Category deleted successfully!"
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not delete category"
        )
