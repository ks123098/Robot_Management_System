"""
Maintenance routes - UC10: Manage AMR Maintenance Mode
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import AmrRobot, Mission
from app.schemas.robot_schemas import RobotResponse

router = APIRouter()


@router.post("/robots/{robot_id}/maintenance-mode", response_model=RobotResponse)
async def set_maintenance_mode(robot_id: str, db: Session = Depends(get_db)):
    """
    Set robot to maintenance mode - UC10: Manage AMR Maintenance Mode
    """
    robot = db.query(AmrRobot).filter(AmrRobot.id == robot_id).first()
    
    if not robot:
        raise HTTPException(status_code=404, detail="Robot not found")
    
    # Check if robot has active mission
    if robot.current_mission_id:
        mission = db.query(Mission).filter(Mission.id == robot.current_mission_id).first()
        if mission and mission.status == "InProgress":
            raise HTTPException(
                status_code=400,
                detail="Cannot set maintenance mode: robot has active mission. Cancel mission first."
            )
        robot.current_mission_id = None
    
    # Set to maintenance mode
    robot.change_status("Maintenance")
    
    db.commit()
    db.refresh(robot)
    
    return RobotResponse.from_orm(robot)


@router.post("/robots/{robot_id}/available", response_model=RobotResponse)
async def set_available(robot_id: str, db: Session = Depends(get_db)):
    """
    Set robot back to available (Idle) after maintenance
    """
    robot = db.query(AmrRobot).filter(AmrRobot.id == robot_id).first()
    
    if not robot:
        raise HTTPException(status_code=404, detail="Robot not found")
    
    if robot.current_status != "Maintenance":
        raise HTTPException(
            status_code=400,
            detail=f"Robot is not in maintenance mode (current status: {robot.current_status})"
        )
    
    # Set to idle/available
    robot.change_status("Idle")
    
    db.commit()
    db.refresh(robot)
    
    return RobotResponse.from_orm(robot)


@router.get("/robots/maintenance/list")
async def get_robots_in_maintenance(db: Session = Depends(get_db)):
    """
    Get list of robots currently in maintenance mode
    """
    robots = db.query(AmrRobot).filter(AmrRobot.current_status == "Maintenance").all()
    
    return {
        "robots": [RobotResponse.from_orm(robot) for robot in robots],
        "total": len(robots)
    }
