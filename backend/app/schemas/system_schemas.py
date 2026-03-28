from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class AlarmBase(BaseModel):
    """Base schema for Alarm"""
    severity: str
    message: str
    is_active: bool = True


class AlarmCreate(AlarmBase):
    """Schema for creating alarm"""
    id: str
    robot_id: Optional[str] = None


class AlarmResponse(AlarmBase):
    """Schema for alarm response"""
    id: str
    timestamp: datetime
    robot_id: Optional[str] = None
    
    class Config:
        from_attributes = True


class SystemConfigResponse(BaseModel):
    """Schema for system config response"""
    id: str
    max_global_speed: float
    min_battery_level_for_mission: float
    telemetry_interval_seconds: int
    
    class Config:
        from_attributes = True


class SystemConfigUpdate(BaseModel):
    """Schema for updating system config"""
    max_global_speed: Optional[float] = None
    min_battery_level_for_mission: Optional[float] = None
    telemetry_interval_seconds: Optional[int] = None


class ChargingStationResponse(BaseModel):
    """Schema for charging station response"""
    id: str
    location_id: str
    capacity: int
    current_robots: List[str] = []
    
    class Config:
        from_attributes = True


class ReportResponse(BaseModel):
    """Schema for report response"""
    id: str
    type: str
    period_start: datetime
    period_end: datetime
    generated_at: datetime
    data: Optional[dict] = None
    
    class Config:
        from_attributes = True
