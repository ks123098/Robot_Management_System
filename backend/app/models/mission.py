from sqlalchemy import Column, String, Float, Integer, ForeignKey, Boolean, DateTime
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime


class Mission(Base):
    __tablename__ = "missions"
    
    id = Column(String, primary_key=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String, nullable=False, default="Planned")
    priority = Column(Integer, default=5)
    max_speed = Column(Float, default=1.5)
    estimated_duration_minutes = Column(Float, nullable=True)
    route_id = Column(String, ForeignKey('navigation_routes.id'), nullable=True)
    robot_id = Column(String, ForeignKey('amr_robots.id'), nullable=True)
    mission_order_id = Column(String, ForeignKey('mission_orders.id'), nullable=True)
    
    route = relationship("NavigationRoute", back_populates="missions")
    robot = relationship(
        "AmrRobot", 
        back_populates="missions",
        foreign_keys=[robot_id],
        primaryjoin="Mission.robot_id==AmrRobot.id"
    )
    mission_order = relationship("MissionOrder", back_populates="missions")
    steps = relationship("MissionStep", back_populates="mission", order_by="MissionStep.sequence_no")
    
    def start(self):
        self.status = "InProgress"
    
    def cancel(self):
        self.status = "Cancelled"
    
    def complete(self):
        self.status = "Completed"
    
    def recalculate_eta(self) -> float:
        if self.route and self.max_speed > 0:
            self.estimated_duration_minutes = (self.route.length_meters / self.max_speed) / 60
        return self.estimated_duration_minutes or 0.0


class MissionStep(Base):
    __tablename__ = "mission_steps"
    
    id = Column(String, primary_key=True, index=True)
    sequence_no = Column(Integer, nullable=False)
    target_waypoint_id = Column(String, ForeignKey('waypoints.id'), nullable=False)
    action_type = Column(String, nullable=False)
    completed = Column(Boolean, default=False)
    mission_id = Column(String, ForeignKey('missions.id'), nullable=False)
    
    mission = relationship("Mission", back_populates="steps")
    target_waypoint = relationship("Waypoint")
    
    def is_completed(self) -> bool:
        return self.completed
    
    def mark_completed(self):
        self.completed = True


class TaskTemplate(Base):
    __tablename__ = "task_templates"
    
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    mission_type = Column(String, nullable=False, default="goal")
    priority = Column(Integer, default=5)
    max_speed = Column(Float, default=1.5)
    estimated_duration_minutes = Column(Float, nullable=True)
    route_id = Column(String, ForeignKey('navigation_routes.id'), nullable=True)
    is_active = Column(Boolean, default=True)
    
    route = relationship("NavigationRoute")
    steps = relationship("TaskTemplateStep", back_populates="template", order_by="TaskTemplateStep.sequence_no")


class TaskTemplateStep(Base):
    __tablename__ = "task_template_steps"
    
    id = Column(String, primary_key=True, index=True)
    sequence_no = Column(Integer, nullable=False)
    target_waypoint_id = Column(String, ForeignKey('waypoints.id'), nullable=False)
    action_type = Column(String, nullable=False)
    template_id = Column(String, ForeignKey('task_templates.id'), nullable=False)
    
    template = relationship("TaskTemplate", back_populates="steps")
    target_waypoint = relationship("Waypoint")
