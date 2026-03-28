from sqlalchemy import Column, String, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base
from typing import Optional


class AmrRobot(Base):
    """
    AmrRobot model - represents an Autonomous Mobile Robot
    """
    __tablename__ = "amr_robots"
    
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True)
    current_status = Column(String, nullable=False, default="Idle")  # Idle, Active, Charging, Maintenance, Error
    battery_level = Column(Float, default=100.0)
    current_position_id = Column(String, ForeignKey('waypoints.id'), nullable=True)
    current_mission_id = Column(String, ForeignKey('missions.id'), nullable=True)
    
    # Relationships
    current_position = relationship("Waypoint", foreign_keys=[current_position_id])
    current_mission = relationship(
        "Mission", 
        foreign_keys=[current_mission_id], 
        post_update=True,
        primaryjoin="AmrRobot.current_mission_id==Mission.id"
    )
    missions = relationship(
        "Mission", 
        back_populates="robot", 
        foreign_keys="Mission.robot_id",
        primaryjoin="AmrRobot.id==Mission.robot_id"
    )
    telemetry_records = relationship("TelemetryRecord", back_populates="robot")
    alarms = relationship("Alarm", back_populates="robot")
    
    def assign_mission(self, mission):
        """Assign a mission to the robot"""
        if self.validate_mission(mission):
            self.current_mission_id = mission.id
            self.current_status = "Active"
            mission.status = "Assigned"
            return True
        return False
    
    def update_telemetry(self, telemetry):
        """Update robot with new telemetry data"""
        self.battery_level = telemetry.battery_level
        if telemetry.position:
            self.current_position_id = telemetry.position.id
    
    def change_status(self, status: str):
        """Change robot status"""
        valid_statuses = ["Idle", "Active", "Charging", "Maintenance", "Error"]
        if status in valid_statuses:
            self.current_status = status
    
    def validate_mission(self, mission) -> bool:
        """Validate if robot can accept mission"""
        # Check if robot is available (Idle, Active, or Charging can accept missions)
        if self.current_status not in ["Idle", "Active", "Charging"]:
            return False
        
        # Check battery level
        if self.battery_level < 20.0:
            return False
        
        return True
