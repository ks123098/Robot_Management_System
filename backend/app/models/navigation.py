from sqlalchemy import Column, String, Float, Boolean, Integer, ForeignKey, Table
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime
from sqlalchemy import DateTime
from typing import List

class Waypoint(Base):
    """
    Waypoint model - represents a point on the map
    """
    __tablename__ = "waypoints"
    
    id = Column(String, primary_key=True, index=True)
    x = Column(Float, nullable=False)
    y = Column(Float, nullable=False)
    orientation_deg = Column(Float, default=0.0)
    zone_id = Column(String, ForeignKey('zones.id'), nullable=True)
    map_layout_id = Column(String, ForeignKey('map_layouts.id'), nullable=True)
    
    # Relationships
    zone = relationship("Zone", back_populates="waypoints")
    map_layout = relationship("MapLayout", back_populates="waypoints")
    
    def distance_to(self, other: 'Waypoint') -> float:
        """Calculate Euclidean distance to another waypoint"""
        return ((self.x - other.x)**2 + (self.y - other.y)**2)**0.5
    
    def belongs_to_zone(self, zone: 'Zone') -> bool:
        return self.zone_id == zone.id


class NavigationRoute(Base):
    """
    NavigationRoute model - represents a pre-defined, ordered sequence of waypoints.
    """
    __tablename__ = "navigation_routes"
    
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True)
    description = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    waypoints = relationship("RouteWaypoint", back_populates="route", order_by="RouteWaypoint.sequence", cascade="all, delete-orphan")
    missions = relationship("Mission", back_populates="route")
    
    @property
    def length_meters(self) -> float:
        """Calculate total route length on the fly"""
        if len(self.waypoints) < 2:
            return 0.0
        
        total = 0.0
        for i in range(len(self.waypoints) - 1):
            wp1 = self.waypoints[i].waypoint
            wp2 = self.waypoints[i + 1].waypoint
            if wp1 and wp2:
                total += wp1.distance_to(wp2)
        
        return total


class RouteWaypoint(Base):
    """
    Association object between NavigationRoute and Waypoint, defining the sequence.
    """
    __tablename__ = "route_waypoints"
    
    route_id = Column(String, ForeignKey('navigation_routes.id'), primary_key=True)
    waypoint_id = Column(String, ForeignKey('waypoints.id'), primary_key=True)
    sequence = Column(Integer, primary_key=True)
    
    # Relationships
    route = relationship("NavigationRoute", back_populates="waypoints")
    waypoint = relationship("Waypoint")


class Zone(Base):
    """
    Zone model - represents a named area on the map
    """
    __tablename__ = "zones"
    
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    type = Column(String, nullable=False, default="Storage")  # Storage, LoadingDock, Restricted, Charging
    max_allowed_speed = Column(Float, default=2.0)
    restricted = Column(Boolean, default=False)
    map_layout_id = Column(String, ForeignKey('map_layouts.id'), nullable=False)
    
    # Geometric properties for visual representation
    x = Column(Float, default=0.0)  # X position (meters)
    y = Column(Float, default=0.0)  # Y position (meters)
    width = Column(Float, default=10.0)  # Width (meters)
    height = Column(Float, default=10.0)  # Height (meters)
    
    # Relationships
    waypoints = relationship("Waypoint", back_populates="zone")
    map_layout = relationship("MapLayout", back_populates="zones")



class MapLayout(Base):
    """
    MapLayout model - represents the facility map
    """
    __tablename__ = "map_layouts"
    
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    waypoints = relationship("Waypoint", back_populates="map_layout")
    zones = relationship("Zone", back_populates="map_layout")
    
    def find_waypoint_by_id(self, waypoint_id: str):
        """Find waypoint by ID"""
        return next((wp for wp in self.waypoints if wp.id == waypoint_id), None)
    
    def find_zone_by_position(self, x: float, y: float):
        """Find zone by position - simplified implementation"""
        # In real implementation, this would check if (x,y) is within zone polygon
        for zone in self.zones:
            for wp in zone.waypoints:
                if abs(wp.x - x) < 1.0 and abs(wp.y - y) < 1.0:
                    return zone
        return None
