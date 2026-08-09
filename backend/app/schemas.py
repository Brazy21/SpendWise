from datetime import date
from pydantic import BaseModel, EmailStr


# -------------------------
# User Registration Schema
# -------------------------

class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    phone: str | None = None
    gender: str | None = None
    date_of_birth: date | None = None


# -------------------------
# Response Schema
# -------------------------

class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    phone: str | None
    gender: str | None
    date_of_birth: date | None

class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str

    class Config:
        from_attributes = True

# -------------------------
# Income Schemas
# -------------------------

class IncomeCreate(BaseModel):
    source: str
    amount: float
    date: date
    payment_method: str | None = None
    description: str | None = None

class IncomeUpdate(BaseModel):
    source: str
    amount: float
    date: date
    payment_method: str | None = None
    description: str | None = None


class IncomeResponse(BaseModel):
    id: int
    source: str
    amount: float
    date: date
    payment_method: str | None
    description: str | None

    class Config:
        from_attributes = True


# -------------------------
# Expense Schemas
# -------------------------

class ExpenseCreate(BaseModel):
    category: str
    amount: float
    date: date
    payment_method: str | None = None
    description: str | None = None


class ExpenseUpdate(BaseModel):
    category: str
    amount: float
    date: date
    payment_method: str | None = None
    description: str | None = None


class ExpenseResponse(BaseModel):
    id: int
    category: str
    amount: float
    date: date
    payment_method: str | None
    description: str | None

    class Config:
        from_attributes = True

# -------------------------
# Budget Schemas
# -------------------------

class BudgetCreate(BaseModel):
    month: str
    year: int
    amount: float


class BudgetUpdate(BaseModel):
    month: str
    year: int
    amount: float


class BudgetResponse(BaseModel):
    id: int
    month: str
    year: int
    amount: float
    spent: float

    class Config:
        from_attributes = True

class RecentTransaction(BaseModel):
    type: str
    title: str
    amount: float
    date: date

    class Config:
        from_attributes = True

class RecentActivity(BaseModel):
    activity: str
    title: str
    date: date

    class Config:
        from_attributes = True


class DashboardResponse(BaseModel):
    total_income: float
    total_expense: float
    remaining_balance: float
    budget: float
    budget_used_percentage: float
    budget_remaining: float
    full_name: str

    recent_transactions: list[RecentTransaction]
    recent_activity: list[RecentActivity]

class MonthlyExpenseResponse(BaseModel):
    month: str
    total_expense: float

class MonthlyComparisonResponse(BaseModel):
    month: str
    income: float
    expense: float

class RecentTransaction(BaseModel):
    type: str
    title: str
    amount: float
    date: date

    class Config:
        from_attributes = True



class BudgetWithSpentResponse(BaseModel):
    id: int
    month: str
    year: int
    amount: float
    spent: float

class ChangePassword(BaseModel):
    current_password: str
    new_password: str

class ProfileUpdate(BaseModel):
    full_name: str
    phone: str | None = None
    gender: str | None = None
    date_of_birth: date | None = None