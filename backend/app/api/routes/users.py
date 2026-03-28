from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import uuid
from app.database import get_db
from app.models.user import User, Role
from app.schemas.user_schemas import UserResponse, UserCreate, UserUpdate, RoleResponse

router = APIRouter()

@router.get("/", response_model=List[UserResponse])
async def get_all_users(db: Session = Depends(get_db)):
    """Get all users"""
    users = db.query(User).all()
    return [UserResponse.from_orm(user) for user in users]

@router.get("/{user_id}", response_model=UserResponse)
async def get_user(user_id: str, db: Session = Depends(get_db)):
    """Get specific user"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse.from_orm(user)

@router.post("/", response_model=UserResponse, status_code=201)
async def create_user(user_data: UserCreate, db: Session = Depends(get_db)):
    """Create new user"""
    # Check if username exists
    existing = db.query(User).filter(User.username == user_data.username).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    # Check role
    role = db.query(Role).filter(Role.id == user_data.role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    
    # Generate ID if not provided (frontend might not send it)
    # The schema might require it, but we can handle it.
    # Actually, let's generate a UUID here for safety
    new_id = f"user-{uuid.uuid4().hex[:8]}"

    user = User(
        id=new_id,
        username=user_data.username,
        password_hash=User.hash_password(user_data.password),
        full_name=user_data.full_name,
        role_id=user_data.role_id
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return UserResponse.from_orm(user)

@router.put("/{user_id}", response_model=UserResponse)
async def update_user(user_id: str, user_update: UserUpdate, db: Session = Depends(get_db)):
    """Update user"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user_update.username:
        # Check uniqueness if username changes
        if user_update.username != user.username:
             existing = db.query(User).filter(User.username == user_update.username).first()
             if existing:
                 raise HTTPException(status_code=400, detail="Username already exists")
        user.username = user_update.username
        
    if user_update.full_name:
        user.full_name = user_update.full_name
        
    if user_update.role_id:
        role = db.query(Role).filter(Role.id == user_update.role_id).first()
        if not role:
            raise HTTPException(status_code=404, detail="Role not found")
        user.role_id = user_update.role_id
        
    if user_update.password:
        user.password_hash = User.hash_password(user_update.password)
        
    db.commit()
    db.refresh(user)
    return UserResponse.from_orm(user)

@router.delete("/{user_id}")
async def delete_user(user_id: str, db: Session = Depends(get_db)):
    """Delete user"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}

@router.get("/roles/all", response_model=List[RoleResponse])
async def get_all_roles(db: Session = Depends(get_db)):
    """Get all roles"""
    roles = db.query(Role).all()
    return [RoleResponse.from_orm(role) for role in roles]
