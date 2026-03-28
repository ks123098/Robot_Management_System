from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class RobotBase(BaseModel):
    """Base schema for Robot"""
    name: str
    current_status: str = "Idle"
    battery_level: float = 100.0


class RobotCreate(RobotBase):
    """Schema for creating a robot"""
    id: str


class RobotResponse(RobotBase):
    """Schema for robot response"""
    id: str
    current_position_id: Optional[str] = None
    current_mission_id: Optional[str] = None
    
    class Config:
        from_attributes = True


class RobotUpdate(BaseModel):
    """Schema for updating robot"""
    name: Optional[str] = None
    current_status: Optional[str] = None
    battery_level: Optional[float] = None
    current_position_id: Optional[str] = None


class RobotListResponse(BaseModel):
    """Schema for list of robots"""
    robots: list[RobotResponse]
    total: int
