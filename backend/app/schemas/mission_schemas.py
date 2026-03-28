from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class MissionStepBase(BaseModel):
    sequence_no: int
    target_waypoint_id: str
    action_type: str
    completed: bool = False


class MissionStepCreate(MissionStepBase):
    pass


class MissionStepResponse(MissionStepBase):
    id: str
    mission_id: str
    
    class Config:
        from_attributes = True


class MissionBase(BaseModel):
    status: str = "Planned"
    priority: int = 5
    max_speed: float = 1.5
    estimated_duration_minutes: Optional[float] = None


class MissionCreate(MissionBase):
    id: str
    robot_id: Optional[str] = None
    route_id: Optional[str] = None
    steps: Optional[List[MissionStepCreate]] = []


class MissionResponse(MissionBase):
    id: str
    created_at: datetime
    robot_id: Optional[str] = None
    route_id: Optional[str] = None
    steps: List[MissionStepResponse] = []
    
    class Config:
        from_attributes = True


class MissionUpdate(BaseModel):
    status: Optional[str] = None
    priority: Optional[int] = None
    max_speed: Optional[float] = None
    robot_id: Optional[str] = None


class MissionListResponse(BaseModel):
    missions: List[MissionResponse]
    total: int


class TaskTemplateStepBase(BaseModel):
    sequence_no: int
    target_waypoint_id: str
    action_type: str


class TaskTemplateStepResponse(TaskTemplateStepBase):
    id: str
    
    class Config:
        from_attributes = True


class TaskTemplateBase(BaseModel):
    name: str
    mission_type: str
    priority: int = 5
    max_speed: float = 1.5
    estimated_duration_minutes: Optional[float] = None
    description: Optional[str] = None


class TaskTemplateCreate(TaskTemplateBase):
    id: str
    route_id: Optional[str] = None
    steps: Optional[List[TaskTemplateStepBase]] = []


class TaskTemplateResponse(TaskTemplateBase):
    id: str
    route_id: Optional[str] = None
    is_active: bool = True
    steps: List[TaskTemplateStepResponse] = []
    
    class Config:
        from_attributes = True


class TaskTemplateListResponse(BaseModel):
    templates: List[TaskTemplateResponse]
    total: int
