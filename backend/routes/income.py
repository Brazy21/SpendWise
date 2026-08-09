
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Income, User
from app.schemas import IncomeCreate, IncomeResponse, IncomeUpdate
from app.oauth2 import get_current_user
from fastapi import APIRouter, Depends, HTTPException



router = APIRouter(
    prefix="/income",
    tags=["Income"]
)

@router.post("/", response_model=IncomeResponse)
def add_income(
    income: IncomeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_income = Income(
        source=income.source,
        amount=income.amount,
        date=income.date,
        payment_method=income.payment_method,
        description=income.description,
        user_id=current_user.id
    )

    db.add(new_income)
    db.commit()
    db.refresh(new_income)

    return new_income

from typing import Optional
from sqlalchemy import extract

@router.get("/", response_model=list[IncomeResponse])
def get_all_income(
    source: Optional[str] = None,
    month: Optional[int] = None,
    payment_method: Optional[str] = None,
    sort: str = "newest",

    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    query = db.query(Income).filter(
        Income.user_id == current_user.id
    )

    if source:
        query = query.filter(
            Income.source.ilike(f"%{source}%")
        )

    if month:
        query = query.filter(
            extract("month", Income.date) == month
        )

    if payment_method:
        query = query.filter(
    Income.payment_method.ilike(f"%{payment_method}%")
)

    if sort == "newest":
        query = query.order_by(Income.date.desc())

    elif sort == "oldest":
        query = query.order_by(Income.date.asc())

    elif sort == "highest":
        query = query.order_by(Income.amount.desc())

    elif sort == "lowest":
        query = query.order_by(Income.amount.asc())

    incomes = query.all()

    return incomes

@router.put("/{income_id}", response_model=IncomeResponse)
def update_income(
    income_id: int,
    income: IncomeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    db_income = (
        db.query(Income)
        .filter(
            Income.id == income_id,
            Income.user_id == current_user.id
        )
        .first()
    )

    if not db_income:
        raise HTTPException(
            status_code=404,
            detail="Income not found"
        )

    db_income.source = income.source
    db_income.amount = income.amount
    db_income.date = income.date
    db_income.payment_method = income.payment_method
    db_income.description = income.description

    db.commit()
    db.refresh(db_income)

    return db_income

@router.delete("/{income_id}")
def delete_income(
    income_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    db_income = (
        db.query(Income)
        .filter(
            Income.id == income_id,
            Income.user_id == current_user.id
        )
        .first()
    )

    if not db_income:
        raise HTTPException(
            status_code=404,
            detail="Income not found"
        )

    db.delete(db_income)
    db.commit()

    return {
        "message": "Income deleted successfully"
    }