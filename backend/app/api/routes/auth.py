"""
Authentication routes - Mock authentication system
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User, Role
from app.schemas.user_schemas import UserLogin, Token, UserResponse, RoleResponse
from app.utils.auth_utils import create_access_token

router = APIRouter()


@router.post("/login", response_model=Token)
async def login(user_data: UserLogin, db: Session = Depends(get_db)):
    """
    Mock login endpoint
    """
    # Find user by username
    user = db.query(User).filter(User.username == user_data.username).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )
    
    # Verify password
    if not user.verify_password(user_data.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )
    
    # Get user role
    role = db.query(Role).filter(Role.id == user.role_id).first()
    
    # Create access token
    access_token = create_access_token(
        data={"sub": user.username, "user_id": user.id, "role": role.name}
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse(
            id=user.id,
            username=user.username,
            full_name=user.full_name,
            role_id=user.role_id
        ),
        role=RoleResponse(
            id=role.id,
            name=role.name,
            description=role.description,
            permissions=role.permissions
        )
    )


@router.get("/me", response_model=UserResponse)
async def get_current_user(db: Session = Depends(get_db)):
    """
    Get current user info (mock - would use JWT token in real implementation)
    """
    # In real implementation, would decode JWT token from Authorization header
    # For mock, return first operator user
    user = db.query(User).filter(User.username == "operator@rms.com").first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponse(
        id=user.id,
        username=user.username,
        full_name=user.full_name,
        role_id=user.role_id
    )
