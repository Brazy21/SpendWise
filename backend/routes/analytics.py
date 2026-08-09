from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models import Income, Expense, User
from app.schemas import (
    MonthlyExpenseResponse,
    MonthlyComparisonResponse
)
from app.oauth2 import get_current_user

router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)

@router.get("/monthly-expenses", response_model=list[MonthlyExpenseResponse])
def monthly_expenses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    expenses = (
        db.query(
            func.to_char(Expense.date, "Month").label("month"),
            func.sum(Expense.amount).label("total_expense")
        )
        .filter(Expense.user_id == current_user.id)
        .group_by(func.to_char(Expense.date, "Month"))
        .order_by(func.min(Expense.date))
        .all()
    )

    return [
        {
            "month": row.month.strip(),
            "total_expense": row.total_expense
        }
        for row in expenses
    ]

@router.get("/monthly-comparison", response_model=list[MonthlyComparisonResponse])
def monthly_comparison(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    income_data = (
        db.query(
            func.to_char(Income.date, "Month").label("month"),
            func.sum(Income.amount).label("income")
        )
        .filter(Income.user_id == current_user.id)
        .group_by(func.to_char(Income.date, "Month"))
        .all()
    )

    expense_data = (
        db.query(
            func.to_char(Expense.date, "Month").label("month"),
            func.sum(Expense.amount).label("expense")
        )
        .filter(Expense.user_id == current_user.id)
        .group_by(func.to_char(Expense.date, "Month"))
        .all()
    )

    result = {}

    for row in income_data:
        month = row.month.strip()
        result[month] = {
            "month": month,
            "income": row.income,
            "expense": 0
        }

    for row in expense_data:
        month = row.month.strip()

        if month not in result:
            result[month] = {
                "month": month,
                "income": 0,
                "expense": row.expense
            }
        else:
            result[month]["expense"] = row.expense

    return list(result.values())