from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class TelemetryRecordBase(BaseModel):
    """Base schema for TelemetryRecord"""
    velocity: float = 0.0
    acceleration: float = 0.0
    battery_level: float
    error_code: Optional[str] = None


class TelemetryRecordCreate(TelemetryRecordBase):
    """Schema for creating telemetry record"""
    id: str
    robot_id: str
    position_id: Optional[str] = None


class TelemetryRecordResponse(TelemetryRecordBase):
    """Schema for telemetry record response"""
    id: str
    timestamp: datetime
    robot_id: str
    position_id: Optional[str] = None
    
    class Config:
        from_attributes = True


class TelemetryListResponse(BaseModel):
    """Schema for list of telemetry records"""
    records: list[TelemetryRecordResponse]
    total: int
