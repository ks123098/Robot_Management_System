"""
Alarms routes - UC9: Handle Alarms and Errors
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models import Alarm
from app.schemas.system_schemas import AlarmResponse, AlarmCreate

router = APIRouter()


@router.get("/", response_model=List[AlarmResponse])
async def get_all_alarms(
    active_only: bool = False,
    severity: Optional[str] = None,
    robot_id: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Get all alarms with optional filtering - UC9: Handle Alarms and Errors
    """
    query = db.query(Alarm)
    
    if active_only:
        query = query.filter(Alarm.is_active == True)
    if severity:
        query = query.filter(Alarm.severity == severity)
    if robot_id:
        query = query.filter(Alarm.robot_id == robot_id)
    
    alarms = query.order_by(Alarm.timestamp.desc()).all()
    
    return [AlarmResponse.from_orm(alarm) for alarm in alarms]


@router.get("/{alarm_id}", response_model=AlarmResponse)
async def get_alarm(alarm_id: str, db: Session = Depends(get_db)):
    """
    Get specific alarm details
    """
    alarm = db.query(Alarm).filter(Alarm.id == alarm_id).first()
    
    if not alarm:
        raise HTTPException(status_code=404, detail="Alarm not found")
    
    return AlarmResponse.from_orm(alarm)


@router.post("/{alarm_id}/acknowledge")
async def acknowledge_alarm(alarm_id: str, db: Session = Depends(get_db)):
    """
    Acknowledge an alarm
    """
    alarm = db.query(Alarm).filter(Alarm.id == alarm_id).first()
    
    if not alarm:
        raise HTTPException(status_code=404, detail="Alarm not found")
    
    alarm.acknowledge()
    db.commit()
    
    return {"message": "Alarm acknowledged"}


@router.post("/{alarm_id}/close")
async def close_alarm(alarm_id: str, db: Session = Depends(get_db)):
    """
    Close/resolve an alarm
    """
    alarm = db.query(Alarm).filter(Alarm.id == alarm_id).first()
    
    if not alarm:
        raise HTTPException(status_code=404, detail="Alarm not found")
    
    alarm.close()
    db.commit()
    
    return {"message": "Alarm closed"}


@router.get("/stats/summary")
async def get_alarm_summary(db: Session = Depends(get_db)):
    """
    Get alarm statistics summary
    """
    total_alarms = db.query(Alarm).count()
    active_alarms = db.query(Alarm).filter(Alarm.is_active == True).count()
    critical_alarms = db.query(Alarm).filter(
        Alarm.is_active == True, 
        Alarm.severity == "Critical"
    ).count()
    
    return {
        "total": total_alarms,
        "active": active_alarms,
        "critical": critical_alarms
    }
