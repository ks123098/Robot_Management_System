"""
Robots routes - UC1: Monitor Fleet, UC2: View AMR Telemetry
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import AmrRobot, TelemetryRecord, Waypoint
from app.schemas.robot_schemas import RobotResponse, RobotListResponse, RobotUpdate
from app.schemas.telemetry_schemas import TelemetryRecordResponse, TelemetryListResponse

router = APIRouter()


@router.get("/", response_model=RobotListResponse)
async def get_all_robots(db: Session = Depends(get_db)):
    """
    Get all robots - UC1: Monitor Fleet in Real Time
    """
    robots = db.query(AmrRobot).all()
    
    return RobotListResponse(
        robots=[RobotResponse.from_orm(robot) for robot in robots],
        total=len(robots)
    )


@router.get("/{robot_id}", response_model=RobotResponse)
async def get_robot(robot_id: str, db: Session = Depends(get_db)):
    """
    Get specific robot details
    """
    robot = db.query(AmrRobot).filter(AmrRobot.id == robot_id).first()
    
    if not robot:
        raise HTTPException(status_code=404, detail="Robot not found")
    
    return RobotResponse.from_orm(robot)


@router.get("/{robot_id}/telemetry", response_model=TelemetryListResponse)
async def get_robot_telemetry(
    robot_id: str, 
    limit: int = 50,
    db: Session = Depends(get_db)
):
    """
    Get robot telemetry history - UC2: View AMR Telemetry Details
    """
    robot = db.query(AmrRobot).filter(AmrRobot.id == robot_id).first()
    
    if not robot:
        raise HTTPException(status_code=404, detail="Robot not found")
    
    # Get recent telemetry records
    records = db.query(TelemetryRecord)\
        .filter(TelemetryRecord.robot_id == robot_id)\
        .order_by(TelemetryRecord.timestamp.desc())\
        .limit(limit)\
        .all()
    
    return TelemetryListResponse(
        records=[TelemetryRecordResponse.from_orm(record) for record in records],
        total=len(records)
    )


@router.patch("/{robot_id}", response_model=RobotResponse)
async def update_robot(
    robot_id: str,
    robot_update: RobotUpdate,
    db: Session = Depends(get_db)
):
    """
    Update robot (e.g., change status to maintenance)
    """
    robot = db.query(AmrRobot).filter(AmrRobot.id == robot_id).first()
    
    if not robot:
        raise HTTPException(status_code=404, detail="Robot not found")
    
    # Update fields if provided
    if robot_update.name is not None:
        robot.name = robot_update.name
    if robot_update.current_status is not None:
        robot.current_status = robot_update.current_status
    if robot_update.battery_level is not None:
        robot.battery_level = robot_update.battery_level
    if robot_update.current_position_id is not None:
        robot.current_position_id = robot_update.current_position_id
    
    db.commit()
    db.refresh(robot)
    
    return RobotResponse.from_orm(robot)


@router.get("/{robot_id}/position")
async def get_robot_position(robot_id: str, db: Session = Depends(get_db)):
    """
    Get robot current position with coordinates
    """
    robot = db.query(AmrRobot).filter(AmrRobot.id == robot_id).first()
    
    if not robot:
        raise HTTPException(status_code=404, detail="Robot not found")
    
    if not robot.current_position_id:
        return {"robot_id": robot_id, "position": None}
    
    position = db.query(Waypoint).filter(Waypoint.id == robot.current_position_id).first()
    
    return {
        "robot_id": robot_id,
        "position": {
            "id": position.id,
            "x": position.x,
            "y": position.y,
            "orientation_deg": position.orientation_deg
        } if position else None
    }
