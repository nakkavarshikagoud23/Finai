from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services import auth_service

router = APIRouter()

class AuthRequest(BaseModel):
    email: str
    password: str

@router.post("/login")
def login(req: AuthRequest):
    user = auth_service.verify_user(req.email, req.password)
    if user:
        return {"message": "Success", "email": user["email"], "role": user["role"]}
    raise HTTPException(status_code=401, detail="Invalid credentials")

@router.post("/register")
def register(req: AuthRequest):
    user = auth_service.register_user(req.email, req.password)
    if user:
        return {"message": "Registered successfully", "email": user["email"]}
    raise HTTPException(status_code=400, detail="User already exists")
