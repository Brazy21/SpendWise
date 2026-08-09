from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi import Depends

from app.database import Base, engine
import app.models

from app.oauth2 import get_current_user
from app.models import User

from routes.users import router as user_router
from routes.income import router as income_router
from routes.expenses import router as expense_router
from routes.budget import router as budget_router
from routes.dashboard import router as dashboard_router
from routes.analytics import router as analytics_router
from routes.profile import router as profile_router



Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SpendWise API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(user_router)
app.include_router(income_router)
app.include_router(expense_router)
app.include_router(budget_router)
app.include_router(dashboard_router)
app.include_router(analytics_router)
app.include_router(profile_router)

@app.get("/")
def root():
    return {
        "message": "Welcome to SpendWise API 🚀"
    }

@app.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "name": current_user.full_name,
        "email": current_user.email
    }