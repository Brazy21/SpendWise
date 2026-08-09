from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date

from app.database import get_db
from app.models import Income, Expense, Budget, User
from app.schemas import DashboardResponse
from app.oauth2 import get_current_user


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


# ==================================================
# DASHBOARD
# ==================================================

@router.get("/", response_model=DashboardResponse)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # ==================================================
    # TOTAL INCOME
    # ==================================================

    total_income = (
        db.query(func.sum(Income.amount))
        .filter(
            Income.user_id == current_user.id
        )
        .scalar()
        or 0
    )


    # ==================================================
    # TOTAL EXPENSE
    # ==================================================

    total_expense = (
        db.query(func.sum(Expense.amount))
        .filter(
            Expense.user_id == current_user.id
        )
        .scalar()
        or 0
    )


    # ==================================================
    # REMAINING BALANCE
    # ==================================================

    remaining_balance = (
        total_income - total_expense
    )


    # ==================================================
    # CURRENT MONTH BUDGET
    # ==================================================

    today = date.today()

    month_names = {
        1: "January",
        2: "February",
        3: "March",
        4: "April",
        5: "May",
        6: "June",
        7: "July",
        8: "August",
        9: "September",
        10: "October",
        11: "November",
        12: "December"
    }

    current_month = month_names[today.month]
    current_year = today.year


    budget = (
        db.query(Budget)
        .filter(
            Budget.user_id == current_user.id,
            Budget.month == current_month,
            Budget.year == current_year
        )
        .first()
    )


    budget_amount = 0
    budget_remaining = 0
    budget_used_percentage = 0


    if budget:

        monthly_spent = (
            db.query(func.sum(Expense.amount))
            .filter(
                Expense.user_id == current_user.id,
                func.extract(
                    "month",
                    Expense.date
                ) == today.month,
                func.extract(
                    "year",
                    Expense.date
                ) == today.year
            )
            .scalar()
            or 0
        )


        budget_amount = budget.amount

        budget_remaining = (
            budget_amount - monthly_spent
        )


        if budget_amount > 0:

            budget_used_percentage = (
                monthly_spent / budget_amount
            ) * 100


    # ==================================================
    # RECENT INCOME
    # ==================================================

    recent_income = (
        db.query(Income)
        .filter(
            Income.user_id == current_user.id
        )
        .all()
    )


    # ==================================================
    # RECENT EXPENSE
    # ==================================================

    recent_expense = (
        db.query(Expense)
        .filter(
            Expense.user_id == current_user.id
        )
        .all()
    )


    # ==================================================
    # RECENT TRANSACTIONS
    # ==================================================

    transactions = []


    # Income transactions
    for income in recent_income:

        transactions.append({
            "type": "Income",
            "title": income.source,
            "amount": income.amount,
            "date": income.date
        })


    # Expense transactions
    for expense in recent_expense:

        transactions.append({
            "type": "Expense",
            "title": expense.category,
            "amount": expense.amount,
            "date": expense.date
        })


    # Sort newest first
    transactions.sort(
        key=lambda x: x["date"],
        reverse=True
    )


    # Keep only latest 5
    recent_transactions = transactions[:5]


    # ==================================================
    # RECENT ACTIVITY
    # ==================================================

    activities = []


    # --------------------------------------------------
    # Income Activity
    # --------------------------------------------------

    for income in recent_income:

        activities.append({
            "activity": "Added Income",
            "title": income.source,
            "amount": income.amount,
            "date": income.date
        })


    # --------------------------------------------------
    # Expense Activity
    # --------------------------------------------------

    for expense in recent_expense:

        activities.append({
            "activity": "Added Expense",
            "title": expense.category,
            "amount": expense.amount,
            "date": expense.date
        })


    # --------------------------------------------------
    # Budget Activity
    # --------------------------------------------------

    if budget:

        activities.append({
            "activity": "Set Budget",
            "title": f"Monthly Budget · ₹{budget.amount:,.0f}",
            "amount": budget.amount,
            "date": today
        })


    # --------------------------------------------------
    # Sort Activities
    # --------------------------------------------------

    activities.sort(
        key=lambda x: x["date"],
        reverse=True
    )


    # Keep latest 5 activities
    recent_activity = activities[:5]


    # ==================================================
    # RETURN DASHBOARD DATA
    # ==================================================

    return {
        "full_name": current_user.full_name,

        "total_income": total_income,

        "total_expense": total_expense,

        "remaining_balance": remaining_balance,

        "budget": budget_amount,

        "budget_used_percentage": round(
            budget_used_percentage,
            2
        ),

        "budget_remaining": budget_remaining,

        "recent_transactions": recent_transactions,

        "recent_activity": recent_activity
    }


# ==================================================
# MONTHLY EXPENSES
# ==================================================

@router.get("/monthly-expenses")
def monthly_expenses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    expenses = (
        db.query(
            func.extract(
                "month",
                Expense.date
            ).label("month"),

            func.sum(
                Expense.amount
            ).label("total_expense")
        )
        .filter(
            Expense.user_id == current_user.id
        )
        .group_by(
            func.extract(
                "month",
                Expense.date
            )
        )
        .order_by(
            func.extract(
                "month",
                Expense.date
            )
        )
        .all()
    )


    month_names = {
        1: "Jan",
        2: "Feb",
        3: "Mar",
        4: "Apr",
        5: "May",
        6: "Jun",
        7: "Jul",
        8: "Aug",
        9: "Sep",
        10: "Oct",
        11: "Nov",
        12: "Dec"
    }


    result = []


    for row in expenses:

        result.append({
            "month": month_names[
                int(row.month)
            ],

            "total_expense": float(
                row.total_expense
            )
        })


    return result