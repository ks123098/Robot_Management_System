"""
Reports routes - UC6: View Historical Statistics and Reports
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from typing import Optional
from app.database import get_db
from app.models import Mission, AmrRobot, TelemetryRecord, Waypoint

router = APIRouter()


@router.get("/missions/statistics")
async def get_mission_statistics(
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """
    Get mission statistics - UC6: View Historical Statistics
    """
    query = db.query(Mission)
    
    # Apply date filters if provided
    if start_date:
        start_dt = datetime.fromisoformat(start_date)
        query = query.filter(Mission.created_at >= start_dt)
    if end_date:
        end_dt = datetime.fromisoformat(end_date)
        query = query.filter(Mission.created_at <= end_dt)
    
    missions = query.all()
    
    # Calculate statistics
    total_missions = len(missions)
    completed = sum(1 for m in missions if m.status == "Completed")
    cancelled = sum(1 for m in missions if m.status == "Cancelled")
    in_progress = sum(1 for m in missions if m.status == "InProgress")
    planned = sum(1 for m in missions if m.status in ["Planned", "Assigned"])
    
    return {
        "total_missions": total_missions,
        "completed": completed,
        "cancelled": cancelled,
        "in_progress": in_progress,
        "planned": planned,
        "completion_rate": (completed / total_missions * 100) if total_missions > 0 else 0
    }


@router.get("/robots/utilization")
async def get_robot_utilization(
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """
    Get robot utilization statistics
    """
    robots = db.query(AmrRobot).all()
    
    utilization_data = []
    for robot in robots:
        # Get missions for this robot
        query = db.query(Mission).filter(Mission.robot_id == robot.id)
        
        if start_date:
            start_dt = datetime.fromisoformat(start_date)
            query = query.filter(Mission.created_at >= start_dt)
        if end_date:
            end_dt = datetime.fromisoformat(end_date)
            query = query.filter(Mission.created_at <= end_dt)
        
        missions = query.all()
        completed_missions = sum(1 for m in missions if m.status == "Completed")
        
        # Calculate estimated active time (simplified)
        total_duration = sum(
            m.estimated_duration_minutes or 0 
            for m in missions 
            if m.status == "Completed"
        )
        
        utilization_data.append({
            "robot_id": robot.id,
            "robot_name": robot.name,
            "total_missions": len(missions),
            "completed_missions": completed_missions,
            "estimated_active_hours": total_duration / 60,
            "current_status": robot.current_status,
            "battery_level": robot.battery_level
        })
    
    return {
        "robots": utilization_data,
        "total_robots": len(robots)
    }


@router.get("/zones/heatmap")
async def get_zone_heatmap(
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """
    Get zone visit frequency for heatmap visualization
    """
    query = db.query(
        Waypoint.zone_id,
        func.count(TelemetryRecord.id).label('visit_count')
    ).join(
        TelemetryRecord, 
        TelemetryRecord.position_id == Waypoint.id
    )
    
    if start_date:
        start_dt = datetime.fromisoformat(start_date)
        query = query.filter(TelemetryRecord.timestamp >= start_dt)
    if end_date:
        end_dt = datetime.fromisoformat(end_date)
        query = query.filter(TelemetryRecord.timestamp <= end_dt)
    
    results = query.group_by(Waypoint.zone_id).all()
    
    heatmap_data = [
        {"zone_id": zone_id, "visit_count": count}
        for zone_id, count in results
        if zone_id is not None
    ]
    
    return {
        "heatmap": heatmap_data,
        "total_zones": len(heatmap_data)
    }


@router.get("/battery/trends")
async def get_battery_trends(
    robot_id: Optional[str] = Query(None),
    hours: int = Query(24, ge=1, le=168),
    db: Session = Depends(get_db)
):
    """
    Get battery consumption trends
    """
    start_time = datetime.utcnow() - timedelta(hours=hours)
    
    query = db.query(TelemetryRecord).filter(
        TelemetryRecord.timestamp >= start_time
    )
    
    if robot_id:
        query = query.filter(TelemetryRecord.robot_id == robot_id)
    
    records = query.order_by(TelemetryRecord.timestamp).all()
    
    # Group by robot
    battery_data = {}
    for record in records:
        if record.robot_id not in battery_data:
            battery_data[record.robot_id] = []
        
        battery_data[record.robot_id].append({
            "timestamp": record.timestamp.isoformat(),
            "battery_level": record.battery_level
        })
    
    return {
        "battery_trends": battery_data,
        "period_hours": hours
    }


@router.get("/distance/traveled")
async def get_distance_traveled(
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """
    Get total distance traveled per robot (estimated from telemetry)
    """
    robots = db.query(AmrRobot).all()
    
    distance_data = []
    for robot in robots:
        query = db.query(TelemetryRecord).filter(TelemetryRecord.robot_id == robot.id)
        
        if start_date:
            start_dt = datetime.fromisoformat(start_date)
            query = query.filter(TelemetryRecord.timestamp >= start_dt)
        if end_date:
            end_dt = datetime.fromisoformat(end_date)
            query = query.filter(TelemetryRecord.timestamp <= end_dt)
        
        records = query.order_by(TelemetryRecord.timestamp).all()
        
        # Simple estimation: velocity * time intervals
        estimated_distance = 0.0
        for i in range(len(records) - 1):
            time_diff = (records[i+1].timestamp - records[i].timestamp).total_seconds()
            avg_velocity = (records[i].velocity + records[i+1].velocity) / 2
            estimated_distance += avg_velocity * time_diff
        
        distance_data.append({
            "robot_id": robot.id,
            "robot_name": robot.name,
            "estimated_distance_meters": round(estimated_distance, 2)
        })
    
    return {
        "distance_per_robot": distance_data,
        "total_distance": sum(d["estimated_distance_meters"] for d in distance_data)
    }
