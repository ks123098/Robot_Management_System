from sqlalchemy import Column, String, Float, Integer, ForeignKey, Boolean, DateTime, JSON
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime


class Alarm(Base):
    """
    Alarm model - represents system/robot alarms and errors
    """
    __tablename__ = "alarms"
    
    id = Column(String, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    severity = Column(String, nullable=False)  # Critical, Warning, Info
    message = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    robot_id = Column(String, ForeignKey('amr_robots.id'), nullable=True)
    
    # Relationships
    robot = relationship("AmrRobot", back_populates="alarms")
    
    def acknowledge(self):
        """Acknowledge the alarm"""
        pass  # In real system, would track acknowledgment
    
    def close(self):
        """Close/resolve the alarm"""
        self.is_active = False
    
    def is_critical(self) -> bool:
        """Check if alarm is critical"""
        return self.severity == "Critical"


class ChargingStation(Base):
    """
    ChargingStation model - represents charging stations for AMRs
    """
    __tablename__ = "charging_stations"
    
    id = Column(String, primary_key=True, index=True)
    location_id = Column(String, ForeignKey('waypoints.id'), nullable=False)
    capacity = Column(Integer, default=1)
    current_robots = Column(JSON, default=list)  # List of robot IDs
    
    # Relationships
    location = relationship("Waypoint")
    
    def can_accept(self, robot) -> bool:
        """Check if station can accept another robot"""
        return len(self.current_robots) < self.capacity
    
    def reserve_slot(self, robot):
        """Reserve a slot for a robot"""
        if self.can_accept(robot) and robot.id not in self.current_robots:
            self.current_robots.append(robot.id)
            return True
        return False
    
    def release_slot(self, robot):
        """Release a robot's slot"""
        if robot.id in self.current_robots:
            self.current_robots.remove(robot.id)


class SystemConfig(Base):
    """
    SystemConfig model - global system parameters
    """
    __tablename__ = "system_configs"
    
    id = Column(String, primary_key=True, index=True)
    max_global_speed = Column(Float, default=2.0)
    min_battery_level_for_mission = Column(Float, default=20.0)
    telemetry_interval_seconds = Column(Integer, default=3)
    
    def is_speed_allowed(self, speed: float, zone=None) -> bool:
        """Check if speed is allowed"""
        if zone:
            return speed <= min(self.max_global_speed, zone.max_allowed_speed)
        return speed <= self.max_global_speed
    
    def is_battery_sufficient(self, level: float) -> bool:
        """Check if battery level is sufficient for mission"""
        return level >= self.min_battery_level_for_mission


class Report(Base):
    """
    Report model - represents analytics reports
    """
    __tablename__ = "reports"
    
    id = Column(String, primary_key=True, index=True)
    type = Column(String, nullable=False)  # Daily, Weekly, Monthly
    period_start = Column(DateTime, nullable=False)
    period_end = Column(DateTime, nullable=False)
    generated_at = Column(DateTime, default=datetime.utcnow)
    data = Column(JSON, nullable=True)  # Report data as JSON
    
    def generate(self):
        """Generate the report"""
        pass  # Implementation in service layer
    
    def export_to_pdf(self):
        """Export report to PDF"""
        pass  # Would use library like reportlab
    
    def export_to_excel(self):
        """Export report to Excel"""
        pass  # Would use library like openpyxl
