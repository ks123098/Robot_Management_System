"""
System Configuration routes - UC8: Configure System Parameters
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.system import SystemConfig
from app.schemas.system_schemas import SystemConfigResponse, SystemConfigUpdate

router = APIRouter()


@router.get("/", response_model=SystemConfigResponse)
async def get_system_config(db: Session = Depends(get_db)):
    """
    Get system configuration - UC8: Configure System Parameters
    """
    config = db.query(SystemConfig).first()
    
    if not config:
        raise HTTPException(status_code=404, detail="System configuration not found")
    
    return SystemConfigResponse.from_orm(config)


@router.patch("/", response_model=SystemConfigResponse)
async def update_system_config(
    config_update: SystemConfigUpdate,
    db: Session = Depends(get_db)
):
    """
    Update system configuration
    """
    config = db.query(SystemConfig).first()
    
    if not config:
        raise HTTPException(status_code=404, detail="System configuration not found")
    
    # Update fields if provided
    if config_update.max_global_speed is not None:
        config.max_global_speed = config_update.max_global_speed
    if config_update.min_battery_level_for_mission is not None:
        config.min_battery_level_for_mission = config_update.min_battery_level_for_mission
    if config_update.telemetry_interval_seconds is not None:
        config.telemetry_interval_seconds = config_update.telemetry_interval_seconds
    
    db.commit()
    db.refresh(config)
    
    return SystemConfigResponse.from_orm(config)
