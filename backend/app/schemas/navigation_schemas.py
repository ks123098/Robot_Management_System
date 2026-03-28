from pydantic import BaseModel
from typing import Optional, List


class WaypointBase(BaseModel):
    """Base schema for Waypoint"""
    x: float
    y: float
    orientation_deg: float = 0.0
    zone_id: Optional[str] = None


class WaypointCreate(WaypointBase):
    """Schema for creating waypoint"""
    id: str


class WaypointResponse(WaypointBase):
    """Schema for waypoint response"""
    id: str
    map_layout_id: Optional[str] = None
    
    class Config:
        from_attributes = True


class ZoneBase(BaseModel):
    """Base schema for Zone"""
    name: str
    type: str
    max_allowed_speed: float = 2.0
    restricted: bool = False


class ZoneCreate(ZoneBase):
    """Schema for creating zone"""
    id: str


class ZoneResponse(ZoneBase):
    """Schema for zone response"""
    id: str
    
    class Config:
        from_attributes = True


class RouteWaypointBase(BaseModel):
    """Base schema for a waypoint in a route."""
    waypoint_id: str
    sequence: int

class RouteWaypointCreate(RouteWaypointBase):
    """Schema to use when creating a route waypoint."""
    pass

class RouteWaypointResponse(RouteWaypointBase):
    """Schema for responding with a route waypoint."""
    waypoint: WaypointResponse

    class Config:
        from_attributes = True


class NavigationRouteBase(BaseModel):
    """Base schema for NavigationRoute"""
    name: str
    description: Optional[str] = None
    is_active: bool = True


class NavigationRouteCreate(NavigationRouteBase):
    """Schema for creating a navigation route with its waypoints."""
    id: str
    waypoints: List[RouteWaypointCreate] = []


class NavigationRouteResponse(NavigationRouteBase):
    """Schema for navigation route response"""
    id: str
    waypoints: List[RouteWaypointResponse] = []
    length_meters: float

    class Config:
        from_attributes = True



class MapLayoutBase(BaseModel):
    """Base schema for MapLayout"""
    name: str


class MapLayoutResponse(MapLayoutBase):
    """Schema for map layout response"""
    id: str
    waypoints: List[WaypointResponse] = []
    zones: List[ZoneResponse] = []
    
    class Config:
        from_attributes = True
