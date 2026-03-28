from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel
from app.database import get_db
from app.models import MissionOrder, Mission, MissionStep, AmrRobot
from datetime import datetime
import uuid

router = APIRouter(prefix="/mission-orders", tags=["mission-orders"])

# Schemas
class TaskDefinition(BaseModel):
    robot_id: str
    action: str  # navigate, pick, drop, charge, patrol
    waypoint_id: str
    sequence_number: int
    parallel_group: Optional[int] = None  # Tasks with same group run in parallel
    description: Optional[str] = None

class MissionOrderCreate(BaseModel):
    name: str
    description: Optional[str] = None
    priority: int = 5
    execution_mode: str = "sequential"  # sequential, parallel, mixed
    tasks: List[TaskDefinition]

class MissionOrderResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    status: str
    priority: int
    created_at: Optional[str]
    started_at: Optional[str]
    completed_at: Optional[str]
    execution_mode: str
    tasks: List[dict]
    
    class Config:
        from_attributes = True

# Endpoints
@router.get("/", response_model=List[MissionOrderResponse])
async def get_mission_orders(db: Session = Depends(get_db)):
    """Get all mission orders"""
    orders = db.query(MissionOrder).all()
    return [order.to_dict() for order in orders]

@router.get("/{order_id}", response_model=MissionOrderResponse)
async def get_mission_order(order_id: str, db: Session = Depends(get_db)):
    """Get a specific mission order"""
    order = db.query(MissionOrder).filter(MissionOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Mission order not found")
    return order.to_dict()

@router.post("/", response_model=MissionOrderResponse)
async def create_mission_order(order_data: MissionOrderCreate, db: Session = Depends(get_db)):
    """Create a new mission order with multiple tasks"""
    
    # Validate robots exist
    robot_ids = list(set([task.robot_id for task in order_data.tasks]))
    robots = db.query(AmrRobot).filter(AmrRobot.id.in_(robot_ids)).all()
    if len(robots) != len(robot_ids):
        raise HTTPException(status_code=400, detail="One or more robots not found")
    
    # Create mission order
    order = MissionOrder(
        id=f"order-{uuid.uuid4().hex[:8]}",
        name=order_data.name,
        description=order_data.description,
        priority=order_data.priority,
        execution_mode=order_data.execution_mode,
        status="Pending",
        tasks=[task.dict() for task in order_data.tasks]
    )
    
    db.add(order)
    db.commit()
    db.refresh(order)
    
    return order.to_dict()

@router.post("/{order_id}/execute")
async def execute_mission_order(order_id: str, db: Session = Depends(get_db)):
    """Execute a mission order - creates individual missions for each task"""
    
    order = db.query(MissionOrder).filter(MissionOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Mission order not found")
    
    if order.status != "Pending":
        raise HTTPException(status_code=400, detail="Mission order already executed or completed")
    
    # Group tasks by parallel_group
    if order.execution_mode == "parallel":
        # All tasks run in parallel
        for task in order.tasks:
            create_mission_from_task(task, order.id, db)
    elif order.execution_mode == "sequential":
        # Tasks run one after another
        for task in sorted(order.tasks, key=lambda x: x.get('sequence_number', 0)):
            create_mission_from_task(task, order.id, db)
    else:  # mixed
        # Group by parallel_group
        groups = {}
        for task in order.tasks:
            group = task.get('parallel_group', task.get('sequence_number', 0))
            if group not in groups:
                groups[group] = []
            groups[group].append(task)
        
        # Execute each group
        for group_id in sorted(groups.keys()):
            for task in groups[group_id]:
                create_mission_from_task(task, order.id, db)
    
    order.status = "InProgress"
    order.started_at = datetime.utcnow()
    db.commit()
    
    return {"message": "Mission order execution started", "order_id": order.id}

@router.patch("/{order_id}/cancel")
async def cancel_mission_order(order_id: str, db: Session = Depends(get_db)):
    """Cancel a mission order and all its missions"""
    
    order = db.query(MissionOrder).filter(MissionOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Mission order not found")
    
    # Cancel all missions
    missions = db.query(Mission).filter(Mission.mission_order_id == order_id).all()
    for mission in missions:
        if mission.status not in ["Completed", "Cancelled"]:
            mission.status = "Cancelled"
    
    order.status = "Cancelled"
    db.commit()
    
    return {"message": "Mission order cancelled", "order_id": order.id}

@router.delete("/{order_id}")
async def delete_mission_order(order_id: str, db: Session = Depends(get_db)):
    """Delete a mission order"""
    
    order = db.query(MissionOrder).filter(MissionOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Mission order not found")
    
    # Delete associated missions
    db.query(Mission).filter(Mission.mission_order_id == order_id).delete()
    
    db.delete(order)
    db.commit()
    
    return {"message": "Mission order deleted"}

# Helper function
def create_mission_from_task(task: dict, order_id: str, db: Session):
    """Create a mission from a task definition"""
    
    mission = Mission(
        id=f"mission-{uuid.uuid4().hex[:8]}",
        robot_id=task['robot_id'],
        status="Assigned",
        priority=5,
        mission_order_id=order_id
    )
    
    db.add(mission)
    
    # Create mission step
    step = MissionStep(
        id=f"step-{uuid.uuid4().hex[:8]}",
        mission_id=mission.id,
        sequence_no=task.get('sequence_number', 1),
        target_waypoint_id=task['waypoint_id'],
        action_type=task['action'],
        completed=False
    )
    
    db.add(step)
    
    # Update robot status if assigned
    if mission.robot_id:
        robot = db.query(AmrRobot).filter(AmrRobot.id == mission.robot_id).first()
        if robot:
            robot.current_mission_id = mission.id
            robot.current_status = "Active"
    
    db.commit()
    
    return mission
