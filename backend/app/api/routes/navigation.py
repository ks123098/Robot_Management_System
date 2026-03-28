from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.navigation import NavigationRoute, RouteWaypoint, Waypoint
from app.schemas.navigation_schemas import (
    NavigationRouteCreate,
    NavigationRouteResponse,
    NavigationRouteBase as NavigationRouteUpdate,
)

router = APIRouter()

@router.post("/", response_model=NavigationRouteResponse, status_code=201)
def create_navigation_route(
    route_data: NavigationRouteCreate, db: Session = Depends(get_db)
):
    """
    Create a new navigation route.
    """
    db_route = db.query(NavigationRoute).filter(NavigationRoute.id == route_data.id).first()
    if db_route:
        raise HTTPException(status_code=400, detail="Route with this ID already exists")

    new_route = NavigationRoute(
        id=route_data.id,
        name=route_data.name,
        description=route_data.description,
        is_active=route_data.is_active,
    )
    db.add(new_route)

    for wp_data in route_data.waypoints:
        waypoint = db.query(Waypoint).filter(Waypoint.id == wp_data.waypoint_id).first()
        if not waypoint:
            raise HTTPException(
                status_code=404, detail=f"Waypoint with ID {wp_data.waypoint_id} not found"
            )
        route_wp = RouteWaypoint(
            route_id=new_route.id,
            waypoint_id=wp_data.waypoint_id,
            sequence=wp_data.sequence,
        )
        db.add(route_wp)

    db.commit()
    db.refresh(new_route)
    return new_route


@router.get("/", response_model=List[NavigationRouteResponse])
def get_all_navigation_routes(db: Session = Depends(get_db)):
    """
    Retrieve all active navigation routes.
    """
    routes = db.query(NavigationRoute).filter(NavigationRoute.is_active == True).all()
    return routes


@router.get("/{route_id}", response_model=NavigationRouteResponse)
def get_navigation_route(route_id: str, db: Session = Depends(get_db)):
    """
    Retrieve a specific navigation route by its ID.
    """
    route = db.query(NavigationRoute).filter(NavigationRoute.id == route_id).first()
    if not route:
        raise HTTPException(status_code=404, detail="Route not found")
    return route


@router.put("/{route_id}", response_model=NavigationRouteResponse)
def update_navigation_route(
    route_id: str,
    route_data: NavigationRouteUpdate,
    db: Session = Depends(get_db),
):
    """
    Update an existing navigation route.
    """
    db_route = db.query(NavigationRoute).filter(NavigationRoute.id == route_id).first()
    if not db_route:
        raise HTTPException(status_code=404, detail="Route not found")

    db_route.name = route_data.name
    db_route.description = route_data.description
    db_route.is_active = route_data.is_active
    
    db.commit()
    db.refresh(db_route)
    return db_route


@router.delete("/{route_id}", status_code=204)
def delete_navigation_route(route_id: str, db: Session = Depends(get_db)):
    """
    Delete a navigation route (soft delete by setting is_active to false).
    """
    db_route = db.query(NavigationRoute).filter(NavigationRoute.id == route_id).first()
    if not db_route:
        raise HTTPException(status_code=404, detail="Route not found")

    db_route.is_active = False
    db.commit()
    return {"detail": "Route deactivated successfully"}
