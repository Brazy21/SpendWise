from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Expense, User
from app.schemas import (
    ExpenseCreate,
    ExpenseUpdate,
    ExpenseResponse
)
from app.oauth2 import get_current_user

router = APIRouter(
    prefix="/expense",
    tags=["Expense"]
)

@router.post("/", response_model=ExpenseResponse)
def add_expense(
    expense: ExpenseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_expense = Expense(
        category=expense.category,
        amount=expense.amount,
        date=expense.date,
        payment_method=expense.payment_method,
        description=expense.description,
        user_id=current_user.id
    )

    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)

    return new_expense

from typing import Optional


from sqlalchemy import extract

@router.get("/", response_model=list[ExpenseResponse])
def get_all_expenses(
    category: Optional[str] = None,
    month : Optional[int] = None,
    payment_method: Optional[str] = None,
    sort: str = "newest",

    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    query = db.query(Expense).filter(
        Expense.user_id == current_user.id
    )

    if category:
      query = query.filter(
        Expense.category.ilike(f"%{category}%")
    )

    if month:
          query = query.filter(
        extract("month", Expense.date) == month
    )

    if payment_method:
              query = query.filter(
        Expense.payment_method.ilike(payment_method)
    )
    if sort == "newest":
        query = query.order_by(Expense.date.desc())

    elif sort == "oldest":
         query = query.order_by(Expense.date.asc())

    elif sort == "highest":
         query = query.order_by(Expense.amount.desc())

    elif sort == "lowest":
         query = query.order_by(Expense.amount.asc())

    expenses = query.all()

    return expenses

      

@router.put("/{expense_id}", response_model=ExpenseResponse)
def update_expense(
    expense_id: int,
    expense: ExpenseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    db_expense = (
        db.query(Expense)
        .filter(
            Expense.id == expense_id,
            Expense.user_id == current_user.id
        )
        .first()
    )

    if not db_expense:
        raise HTTPException(
            status_code=404,
            detail="Expense not found"
        )

    db_expense.category = expense.category
    db_expense.amount = expense.amount
    db_expense.date = expense.date
    db_expense.payment_method = expense.payment_method
    db_expense.description = expense.description

    db.commit()
    db.refresh(db_expense)

    return db_expense

@router.delete("/{expense_id}")
def delete_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    db_expense = (
        db.query(Expense)
        .filter(
            Expense.id == expense_id,
            Expense.user_id == current_user.id
        )
        .first()
    )

    if not db_expense:
        raise HTTPException(
            status_code=404,
            detail="Expense not found"
        )

    db.delete(db_expense)
    db.commit()

    return {
        "message": "Expense deleted successfully"
    }

