from sqlalchemy import Column, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime


class TelemetryRecord(Base):
    """
    TelemetryRecord model - represents a telemetry snapshot from an AMR
    """
    __tablename__ = "telemetry_records"
    
    id = Column(String, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    position_id = Column(String, ForeignKey('waypoints.id'), nullable=True)
    velocity = Column(Float, default=0.0)
    acceleration = Column(Float, default=0.0)
    battery_level = Column(Float, nullable=False)
    error_code = Column(String, nullable=True)
    robot_id = Column(String, ForeignKey('amr_robots.id'), nullable=False)
    
    # Relationships
    position = relationship("Waypoint")
    robot = relationship("AmrRobot", back_populates="telemetry_records")
    
    def is_battery_critical(self, threshold: float = 20.0) -> bool:
        """Check if battery is below critical threshold"""
        return self.battery_level < threshold
    
    def has_error(self) -> bool:
        """Check if telemetry has error code"""
        return self.error_code is not None and self.error_code != ""
