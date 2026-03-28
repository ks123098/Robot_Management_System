from pydantic import BaseModel
from typing import Optional, List

# Role Schemas
class RoleBase(BaseModel):
    name: str
    description: Optional[str] = None
    permissions: List[str] = []

class RoleResponse(RoleBase):
    id: str
    class Config:
        from_attributes = True

# User Schemas
class UserBase(BaseModel):
    username: str
    full_name: str

class UserCreate(UserBase):
    password: str
    role_id: str

class UserUpdate(BaseModel):
    username: Optional[str] = None
    full_name: Optional[str] = None
    role_id: Optional[str] = None
    password: Optional[str] = None  # Optional password update

class UserResponse(UserBase):
    id: str
    role_id: str
    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse
    role: RoleResponse
