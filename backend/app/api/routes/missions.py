from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.models.mission import Mission, MissionStep, TaskTemplate, TaskTemplateStep
from app.models.amr_robot import AmrRobot
from app.services.planner_service import PlannerService
from app.schemas.mission_schemas import (
    MissionResponse,
    MissionCreate,
    MissionUpdate,
    MissionListResponse,
    TaskTemplateCreate,
    TaskTemplateResponse,
    TaskTemplateListResponse,
)

router = APIRouter()


def _create_mission_from_data(mission_data: MissionCreate, db: Session) -> Mission:
    """Helper to create a mission and its steps from payload."""
    mission = Mission(
        id=mission_data.id,
        status=mission_data.status,
        priority=mission_data.priority,
        max_speed=mission_data.max_speed,
        estimated_duration_minutes=mission_data.estimated_duration_minutes,
        robot_id=mission_data.robot_id
    )
    db.add(mission)

    if mission_data.steps:
        for step_data in mission_data.steps:
            step = MissionStep(
                id=f"step-{mission.id}-{step_data.sequence_no}",
                sequence_no=step_data.sequence_no,
                target_waypoint_id=step_data.target_waypoint_id,
                action_type=step_data.action_type,
                completed=False,
                mission_id=mission.id
            )
            db.add(step)
            
    return mission


@router.post("/assign-best", response_model=MissionResponse, status_code=201)
async def assign_mission_to_best_robot(
    mission_data: MissionCreate, db: Session = Depends(get_db)
):
    """
    Creates a mission and assigns it to the best available robot.
    """
    mission_data.status = "Planned"
    mission_data.robot_id = None  # Ensure robot_id is None for auto-assignment
    
    mission = _create_mission_from_data(mission_data, db)
    db.commit()
    db.refresh(mission)

    planner = PlannerService(db)
    assigned_robot = planner.assign_mission_to_best_robot(mission)

    if not assigned_robot:
        raise HTTPException(status_code=404, detail="No available robots found to assign the mission.")

    db.refresh(mission)
    return MissionResponse.from_orm(mission)


@router.get("/", response_model=MissionListResponse)
async def get_all_missions(
    status: Optional[str] = None,
    robot_id: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Mission)
    
    if status:
        query = query.filter(Mission.status == status)
    if robot_id:
        query = query.filter(Mission.robot_id == robot_id)
    
    missions = query.order_by(Mission.created_at.desc()).all()
    
    return MissionListResponse(
        missions=[MissionResponse.from_orm(mission) for mission in missions],
        total=len(missions)
    )


@router.get("/{mission_id}", response_model=MissionResponse)
async def get_mission(mission_id: str, db: Session = Depends(get_db)):
    mission = db.query(Mission).filter(Mission.id == mission_id).first()
    
    if not mission:
        raise HTTPException(status_code=404, detail="Mission not found")
    
    return MissionResponse.from_orm(mission)


@router.post("/", response_model=MissionResponse, status_code=201)
async def create_mission(mission_data: MissionCreate, db: Session = Depends(get_db)):
    if mission_data.robot_id:
        robot = db.query(AmrRobot).filter(AmrRobot.id == mission_data.robot_id).first()
        if not robot:
            raise HTTPException(status_code=404, detail="Robot not found")
        
        if not robot.validate_mission(None):
            raise HTTPException(
                status_code=400, 
                detail=f"Robot {robot.name} cannot accept mission (status: {robot.current_status}, battery: {robot.battery_level}%)"
            )
    
    mission = _create_mission_from_data(mission_data, db)
    
    if mission.robot_id and mission.status in ["Assigned", "InProgress"]:
        robot = db.query(AmrRobot).filter(AmrRobot.id == mission.robot_id).first()
        if robot:
            robot.current_mission_id = mission.id
            robot.current_status = "Active"
    
    db.commit()
    db.refresh(mission)
    
    return MissionResponse.from_orm(mission)


@router.patch("/{mission_id}", response_model=MissionResponse)
async def update_mission(
    mission_id: str,
    mission_update: MissionUpdate,
    db: Session = Depends(get_db)
):
    mission = db.query(Mission).filter(Mission.id == mission_id).first()
    
    if not mission:
        raise HTTPException(status_code=404, detail="Mission not found")
    
    # Update fields if provided
    if mission_update.status is not None:
        mission.status = mission_update.status
    if mission_update.priority is not None:
        mission.priority = mission_update.priority
    if mission_update.max_speed is not None:
        mission.max_speed = mission_update.max_speed
    if mission_update.robot_id is not None:
        mission.robot_id = mission_update.robot_id
    
    db.commit()
    db.refresh(mission)
    
    return MissionResponse.from_orm(mission)


@router.post("/{mission_id}/cancel", response_model=MissionResponse)
async def cancel_mission(mission_id: str, db: Session = Depends(get_db)):
    mission = db.query(Mission).filter(Mission.id == mission_id).first()
    
    if not mission:
        raise HTTPException(status_code=404, detail="Mission not found")
    
    if mission.status in ["Completed", "Cancelled"]:
        raise HTTPException(status_code=400, detail=f"Cannot cancel mission with status: {mission.status}")
    
    mission.cancel()
    
    # Update robot status if assigned
    if mission.robot_id:
        robot = db.query(AmrRobot).filter(AmrRobot.id == mission.robot_id).first()
        if robot:
            robot.current_mission_id = None
            robot.current_status = "Idle"
    
    db.commit()
    db.refresh(mission)
    
    return MissionResponse.from_orm(mission)


@router.post("/{mission_id}/start", response_model=MissionResponse)
async def start_mission(mission_id: str, db: Session = Depends(get_db)):
    mission = db.query(Mission).filter(Mission.id == mission_id).first()
    
    if not mission:
        raise HTTPException(status_code=404, detail="Mission not found")
    
    if mission.status not in ["Planned", "Assigned"]:
        raise HTTPException(status_code=400, detail=f"Cannot start mission with status: {mission.status}")
    
    mission.start()
    db.commit()
    db.refresh(mission)
    
    return MissionResponse.from_orm(mission)


@router.get("/{mission_id}/progress")
async def get_mission_progress(mission_id: str, db: Session = Depends(get_db)):
    mission = db.query(Mission).filter(Mission.id == mission_id).first()
    
    if not mission:
        raise HTTPException(status_code=404, detail="Mission not found")
    
    steps = db.query(MissionStep).filter(MissionStep.mission_id == mission_id).all()
    completed_steps = sum(1 for step in steps if step.completed)
    
    return {
        "mission_id": mission_id,
        "status": mission.status,
        "total_steps": len(steps),
        "completed_steps": completed_steps,
        "progress_percentage": (completed_steps / len(steps) * 100) if steps else 0,
    }


@router.get("/templates", response_model=TaskTemplateListResponse)
async def get_task_templates(db: Session = Depends(get_db)):
    templates = db.query(TaskTemplate).order_by(TaskTemplate.name.asc()).all()
    
    return TaskTemplateListResponse(
        templates=[TaskTemplateResponse.from_orm(t) for t in templates],
        total=len(templates),
    )


@router.get("/templates/{template_id}", response_model=TaskTemplateResponse)
async def get_task_template(template_id: str, db: Session = Depends(get_db)):
    template = db.query(TaskTemplate).filter(TaskTemplate.id == template_id).first()
    
    if not template:
        raise HTTPException(status_code=404, detail="Task template not found")
    
    return TaskTemplateResponse.from_orm(template)


@router.post("/templates", response_model=TaskTemplateResponse, status_code=201)
async def create_task_template(template_data: TaskTemplateCreate, db: Session = Depends(get_db)):
    existing = db.query(TaskTemplate).filter(TaskTemplate.id == template_data.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Task template with this id already exists")
    
    template = TaskTemplate(
        id=template_data.id,
        name=template_data.name,
        description=template_data.description,
        mission_type=template_data.mission_type,
        priority=template_data.priority,
        max_speed=template_data.max_speed,
        estimated_duration_minutes=template_data.estimated_duration_minutes,
        route_id=template_data.route_id,
        is_active=True,
    )
    db.add(template)
    
    for step_data in template_data.steps or []:
        step = TaskTemplateStep(
            id=f"tmpl-step-{template.id}-{step_data.sequence_no}",
            sequence_no=step_data.sequence_no,
            target_waypoint_id=step_data.target_waypoint_id,
            action_type=step_data.action_type,
            template_id=template.id,
        )
        db.add(step)
    
    db.commit()
    db.refresh(template)
    
    return TaskTemplateResponse.from_orm(template)
