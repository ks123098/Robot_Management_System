"""
Maps routes - UC8: Configure Map and System Parameters
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import MapLayout, Waypoint, Zone
from app.schemas.navigation_schemas import (
    MapLayoutResponse, WaypointResponse, WaypointCreate,
    ZoneResponse, ZoneCreate
)

router = APIRouter()


@router.get("/layouts", response_model=List[MapLayoutResponse])
async def get_map_layouts(db: Session = Depends(get_db)):
    """
    Get all map layouts
    """
    layouts = db.query(MapLayout).all()
    return [MapLayoutResponse.from_orm(layout) for layout in layouts]


@router.get("/layouts/{layout_id}", response_model=MapLayoutResponse)
async def get_map_layout(layout_id: str, db: Session = Depends(get_db)):
    """
    Get specific map layout with waypoints and zones
    """
    layout = db.query(MapLayout).filter(MapLayout.id == layout_id).first()
    
    if not layout:
        raise HTTPException(status_code=404, detail="Map layout not found")
    
    return MapLayoutResponse.from_orm(layout)


@router.get("/waypoints", response_model=List[WaypointResponse])
async def get_all_waypoints(db: Session = Depends(get_db)):
    """
    Get all waypoints
    """
    waypoints = db.query(Waypoint).all()
    return [WaypointResponse.from_orm(wp) for wp in waypoints]


@router.post("/waypoints", response_model=WaypointResponse, status_code=201)
async def create_waypoint(waypoint_data: WaypointCreate, db: Session = Depends(get_db)):
    """
    Create new waypoint - UC8: Configure Map
    """
    waypoint = Waypoint(
        id=waypoint_data.id,
        x=waypoint_data.x,
        y=waypoint_data.y,
        orientation_deg=waypoint_data.orientation_deg,
        zone_id=waypoint_data.zone_id
    )
    db.add(waypoint)
    db.commit()
    db.refresh(waypoint)
    
    return WaypointResponse.from_orm(waypoint)


@router.delete("/waypoints/{waypoint_id}")
async def delete_waypoint(waypoint_id: str, db: Session = Depends(get_db)):
    """
    Delete waypoint
    """
    waypoint = db.query(Waypoint).filter(Waypoint.id == waypoint_id).first()
    
    if not waypoint:
        raise HTTPException(status_code=404, detail="Waypoint not found")
    
    db.delete(waypoint)
    db.commit()
    
    return {"message": "Waypoint deleted successfully"}


@router.get("/zones", response_model=List[ZoneResponse])
async def get_all_zones(db: Session = Depends(get_db)):
    """
    Get all zones
    """
    zones = db.query(Zone).all()
    return [ZoneResponse.from_orm(zone) for zone in zones]


@router.post("/zones", response_model=ZoneResponse, status_code=201)
async def create_zone(zone_data: ZoneCreate, db: Session = Depends(get_db)):
    """
    Create new zone - UC8: Configure Map
    """
    zone = Zone(
        id=zone_data.id,
        name=zone_data.name,
        type=zone_data.type,
        max_allowed_speed=zone_data.max_allowed_speed,
        restricted=zone_data.restricted,
        map_layout_id=zone_data.map_layout_id,
        x=zone_data.x if hasattr(zone_data, 'x') else 0.0,
        y=zone_data.y if hasattr(zone_data, 'y') else 0.0,
        width=zone_data.width if hasattr(zone_data, 'width') else 10.0,
        height=zone_data.height if hasattr(zone_data, 'height') else 10.0
    )
    db.add(zone)
    db.commit()
    db.refresh(zone)
    
    return ZoneResponse.from_orm(zone)


@router.patch("/zones/{zone_id}", response_model=ZoneResponse)
async def update_zone(zone_id: str, zone_data: ZoneCreate, db: Session = Depends(get_db)):
    """
    Update zone configuration
    """
    zone = db.query(Zone).filter(Zone.id == zone_id).first()
    
    if not zone:
        raise HTTPException(status_code=404, detail="Zone not found")
    
    zone.name = zone_data.name
    zone.type = zone_data.type
    zone.max_allowed_speed = zone_data.max_allowed_speed
    zone.restricted = zone_data.restricted
    
    # Update geometric properties if provided
    if hasattr(zone_data, 'x'):
        zone.x = zone_data.x
    if hasattr(zone_data, 'y'):
        zone.y = zone_data.y
    if hasattr(zone_data, 'width'):
        zone.width = zone_data.width
    if hasattr(zone_data, 'height'):
        zone.height = zone_data.height
    
    db.commit()
    db.refresh(zone)
    
    return ZoneResponse.from_orm(zone)


@router.delete("/zones/{zone_id}")
async def delete_zone(zone_id: str, db: Session = Depends(get_db)):
    """
    Delete zone
    """
    zone = db.query(Zone).filter(Zone.id == zone_id).first()
    
    if not zone:
        raise HTTPException(status_code=404, detail="Zone not found")
    
    db.delete(zone)
    db.commit()
    
    return {"message": "Zone deleted successfully"}
