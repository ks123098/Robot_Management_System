from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime
from typing import Optional, List, Dict, Any

class MissionOrder(Base):
    """
    MissionOrder - Birden fazla robot için görev emri
    Paralel ve sıralı görevleri destekler
    """
    __tablename__ = "mission_orders"
    
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    status = Column(String, default="Pending")  # Pending, InProgress, Completed, Cancelled, Failed
    priority = Column(Integer, default=5)
    created_at = Column(DateTime, default=datetime.utcnow)
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    created_by = Column(String, nullable=True)
    
    # Execution mode
    execution_mode = Column(String, default="sequential")  # sequential, parallel, mixed
    
    # Tasks (JSON array of task definitions)
    # Each task: {robot_id, action, waypoint_id, sequence_number, parallel_group}
    tasks = Column(JSON, default=[])
    
    # Relationships
    missions = relationship("Mission", back_populates="mission_order")
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "description": self.description,
            "status": self.status,
            "priority": self.priority,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "started_at": self.started_at.isoformat() if self.started_at else None,
            "completed_at": self.completed_at.isoformat() if self.completed_at else None,
            "created_by": self.created_by,
            "execution_mode": self.execution_mode,
            "tasks": self.tasks
        }
