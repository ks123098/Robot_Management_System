from sqlalchemy import Column, String, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base
import hashlib
from typing import List


class Role(Base):
    """
    Role model - represents user roles with permissions
    """
    __tablename__ = "roles"
    
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True)
    description = Column(String, nullable=True)
    permissions = Column(JSON, default=list)  # List of permission strings
    
    # Relationships
    users = relationship("User", back_populates="role")
    
    def add_permission(self, permission: str):
        """Add a permission to the role"""
        if permission not in self.permissions:
            self.permissions.append(permission)
    
    def remove_permission(self, permission: str):
        """Remove a permission from the role"""
        if permission in self.permissions:
            self.permissions.remove(permission)
    
    def has_permission(self, permission: str) -> bool:
        """Check if role has a specific permission"""
        return permission in self.permissions


class User(Base):
    """
    User model - represents system users
    """
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, index=True)
    username = Column(String, nullable=False, unique=True, index=True)
    password_hash = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role_id = Column(String, ForeignKey('roles.id'), nullable=False)
    
    # Relationships
    role = relationship("Role", back_populates="users")
    
    @staticmethod
    def hash_password(password: str) -> str:
        """Hash a password - simple SHA256"""
        return hashlib.sha256(password.encode()).hexdigest()
    
    def verify_password(self, password: str) -> bool:
        """Verify a password against the hash"""
        return self.password_hash == User.hash_password(password)
    
    def has_permission(self, permission: str) -> bool:
        """Check if user has a specific permission"""
        return self.role.has_permission(permission)
