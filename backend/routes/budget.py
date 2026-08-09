from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import extract, func

from app.database import get_db
from app.models import Budget, User, Expense
from app.schemas import (
    BudgetCreate,
    BudgetUpdate,
    BudgetResponse,
    BudgetWithSpentResponse
)
from app.oauth2 import get_current_user

router = APIRouter(
    prefix="/budget",
    tags=["Budget"]
)


# -------------------------------------------------------
# Add Budget
# -------------------------------------------------------
@router.post("/", response_model=BudgetWithSpentResponse)
def add_budget(
    budget: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Prevent duplicate budget for same month & year
    existing = (
        db.query(Budget)
        .filter(
            Budget.user_id == current_user.id,
            Budget.month == budget.month,
            Budget.year == budget.year
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Budget already exists for this month."
        )

    new_budget = Budget(
        month=budget.month,
        year=budget.year,
        amount=budget.amount,
        user_id=current_user.id
    )

    db.add(new_budget)
    db.commit()
    db.refresh(new_budget)

    return {
        "id": new_budget.id,
        "month": new_budget.month,
        "year": new_budget.year,
        "amount": new_budget.amount,
        "spent": 0
    }


# -------------------------------------------------------
# Get All Budgets
# -------------------------------------------------------
from fastapi import Query

@router.get("/", response_model=list[BudgetWithSpentResponse])
def get_all_budgets(
    month: str | None = Query(None),
    year: int | None = Query(None),
    sort: str = Query("newest"),

    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    query = db.query(Budget).filter(
        Budget.user_id == current_user.id
    )

    if month:
        query = query.filter(Budget.month == month)

    if year:
        query = query.filter(Budget.year == year)

    if sort == "oldest":
        query = query.order_by(Budget.year.asc())
    else:
        query = query.order_by(Budget.year.desc())

    budgets = query.all()

    month_map = {
        "January":1,
        "February":2,
        "March":3,
        "April":4,
        "May":5,
        "June":6,
        "July":7,
        "August":8,
        "September":9,
        "October":10,
        "November":11,
        "December":12
    }

    result = []

    for budget in budgets:

        month_number = month_map[budget.month]

        total_spent = (
    db.query(func.sum(Expense.amount))
    .filter(
        Expense.user_id == current_user.id,
        extract("month", Expense.date) == month_number,
        extract("year", Expense.date) == budget.year
    )
    .scalar()
)

        if total_spent is None:
            total_spent = 0
        print("Budget:", budget.month, budget.year)
        print("Spent:", total_spent)

        result.append({
            "id": budget.id,
            "month": budget.month,
            "year": budget.year,
            "amount": budget.amount,
            "spent": total_spent
        })

    return result

# -------------------------------------------------------
# Update Budget
# -------------------------------------------------------
@router.put("/{budget_id}", response_model=BudgetWithSpentResponse)
def update_budget(
    budget_id: int,
    budget: BudgetUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    db_budget = (
        db.query(Budget)
        .filter(
            Budget.id == budget_id,
            Budget.user_id == current_user.id
        )
        .first()
    )

    if not db_budget:
        raise HTTPException(
            status_code=404,
            detail="Budget not found"
        )

    duplicate = (
        db.query(Budget)
        .filter(
            Budget.user_id == current_user.id,
            Budget.month == budget.month,
            Budget.year == budget.year,
            Budget.id != budget_id
        )
        .first()
    )

    if duplicate:
        raise HTTPException(
            status_code=400,
            detail="Budget already exists for this month."
        )

    db_budget.month = budget.month
    db_budget.year = budget.year
    db_budget.amount = budget.amount

    db.commit()
    db.refresh(db_budget)

    month_map = {
        "January": 1,
        "February": 2,
        "March": 3,
        "April": 4,
        "May": 5,
        "June": 6,
        "July": 7,
        "August": 8,
        "September": 9,
        "October": 10,
        "November": 11,
        "December": 12
    }

    month_number = month_map.get(db_budget.month)

    total_spent = (
        db.query(func.sum(Expense.amount))
        .filter(
            Expense.user_id == current_user.id,
            extract("month", Expense.date) == month_number,
            extract("year", Expense.date) == db_budget.year
        )
        .scalar()
    )

    if total_spent is None:
        total_spent = 0

    return {
        "id": db_budget.id,
        "month": db_budget.month,
        "year": db_budget.year,
        "amount": db_budget.amount,
        "spent": float(total_spent)
    }


# -------------------------------------------------------
# Delete Budget
# -------------------------------------------------------
@router.delete("/{budget_id}")
def delete_budget(
    budget_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    db_budget = (
        db.query(Budget)
        .filter(
            Budget.id == budget_id,
            Budget.user_id == current_user.id
        )
        .first()
    )

    if not db_budget:
        raise HTTPException(
            status_code=404,
            detail="Budget not found"
        )

    db.delete(db_budget)
    db.commit()

    return {
        "message": "Budget deleted successfully"
    }