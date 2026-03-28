"""
Robot Movement Simulator Service
Simulates robot movement and generates telemetry data
"""
import asyncio
import random
import uuid
from datetime import datetime
from typing import Dict, List
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.amr_robot import AmrRobot
from app.models.mission import Mission, MissionStep
from app.models.telemetry import TelemetryRecord
from app.models.navigation import Waypoint, Zone
from app.models.system import Alarm
from app.config import settings


class RobotSimulator:
    """
    Simulates robot movement and telemetry generation
    """
    
    def __init__(self):
        self.running = False
        self.robot_states: Dict[str, dict] = {}
    
    async def start(self):
        """Start the simulator"""
        self.running = True
        print("🤖 Robot simulator started")
        
        # Run simulation loop
        while self.running:
            await self.simulation_tick()
            await asyncio.sleep(settings.TELEMETRY_UPDATE_INTERVAL)
    
    def stop(self):
        """Stop the simulator"""
        self.running = False
        print("🛑 Robot simulator stopped")
    
    async def simulation_tick(self):
        """
        Execute one simulation tick
        - Update robot positions
        - Generate telemetry
        - Update mission states
        """
        db = SessionLocal()
        
        try:
            robots = db.query(AmrRobot).all()
            
            for robot in robots:
                await self.update_robot(db, robot)
            
            db.commit()
            
        except Exception as e:
            print(f"❌ Simulator error: {e}")
            db.rollback()
        finally:
            db.close()
    
    async def update_robot(self, db: Session, robot: AmrRobot):
        """Update a single robot's state"""
        
        # Skip robots in maintenance or error state
        if robot.current_status in ["Maintenance", "Error"]:
            return
        
        # Handle charging robots
        if robot.current_status == "Charging":
            await self.handle_charging(db, robot)
            return
        
        # Handle active robots with missions
        if robot.current_status == "Active" and robot.current_mission_id:
            await self.handle_active_mission(db, robot)
        
        # Handle idle robots
        if robot.current_status == "Idle":
            await self.handle_idle(db, robot)
        
        # Generate telemetry
        await self.generate_telemetry(db, robot)
    
    async def handle_charging(self, db: Session, robot: AmrRobot):
        """Handle robot charging"""
        # Increase battery level
        robot.battery_level = min(100.0, robot.battery_level + 2.0)
        
        # If fully charged, set to idle
        if robot.battery_level >= 95.0:
            robot.current_status = "Idle"
    
    async def handle_idle(self, db: Session, robot: AmrRobot):
        """Handle idle robot"""
        # Check if robot is in a charging zone
        if robot.current_position_id:
            current_waypoint = db.query(Waypoint).filter(Waypoint.id == robot.current_position_id).first()
            if current_waypoint:
                # Method 1: Check via zone_id
                should_charge = False
                if current_waypoint.zone_id:
                    zone = db.query(Zone).filter(Zone.id == current_waypoint.zone_id).first()
                    if zone and (zone.type == "Charging" or "charg" in zone.name.lower()):
                        should_charge = True
                
                # Method 2: Fallback - Check via coordinates (hardcoded charging zone bounds)
                # Charging Zone: left 65%, top 45%, width 25%, height 25% of 50x40m map
                if not should_charge:
                    map_width = 50.0
                    map_height = 40.0
                    charge_x1 = map_width * 0.65  # 32.5
                    charge_x2 = map_width * 0.90  # 45.0
                    charge_y1 = map_height * 0.45  # 18.0
                    charge_y2 = map_height * 0.70  # 28.0
                    
                    if (charge_x1 <= current_waypoint.x <= charge_x2 and 
                        charge_y1 <= current_waypoint.y <= charge_y2):
                        should_charge = True
                
                if should_charge and robot.battery_level < 95.0:
                    robot.current_status = "Charging"
                    print(f"⚡ Robot {robot.name} started charging at {current_waypoint.id}")
                    return

        # Check battery level
        if robot.battery_level < 30.0:
            robot.current_status = "Charging"
            
            # Create low battery alarm if critical
            if robot.battery_level < 20.0:
                alarm = Alarm(
                    id=f"alarm-{uuid.uuid4().hex[:8]}",
                    timestamp=datetime.utcnow(),
                    severity="Warning",
                    message=f"Low battery level: {robot.battery_level:.1f}%",
                    is_active=True,
                    robot_id=robot.id
                )
                db.add(alarm)
    
    async def handle_active_mission(self, db: Session, robot: AmrRobot):
        """Handle robot executing a mission"""
        mission = db.query(Mission).filter(Mission.id == robot.current_mission_id).first()
        
        if not mission:
            robot.current_status = "Idle"
            robot.current_mission_id = None
            return
        
        # Get incomplete steps
        steps = db.query(MissionStep).filter(
            MissionStep.mission_id == mission.id,
            MissionStep.completed == False
        ).order_by(MissionStep.sequence_no).all()
        
        if not steps:
            # Mission completed
            mission.complete()
            robot.current_status = "Idle"
            robot.current_mission_id = None
            return
        
        # Work on first incomplete step
        current_step = steps[0]
        target_waypoint = db.query(Waypoint).filter(
            Waypoint.id == current_step.target_waypoint_id
        ).first()
        
        if target_waypoint:
            # Move robot towards target (simplified - instant movement for now)
            robot.current_position_id = target_waypoint.id
            
            # Mark step as completed (with some probability to simulate progress)
            if random.random() > 0.5:  # 50% chance per tick
                current_step.mark_completed()
        
        # Drain battery based on movement
        robot.battery_level = max(0.0, robot.battery_level - settings.BATTERY_DRAIN_RATE / 60 * settings.TELEMETRY_UPDATE_INTERVAL)
        
        # Check for low battery
        if robot.battery_level < 20.0:
            # Cancel mission and go to charging
            mission.cancel()
            robot.current_status = "Charging"
            robot.current_mission_id = None
            
            alarm = Alarm(
                id=f"alarm-{uuid.uuid4().hex[:8]}",
                timestamp=datetime.utcnow(),
                severity="Critical",
                message=f"Mission cancelled due to low battery: {robot.battery_level:.1f}%",
                is_active=True,
                robot_id=robot.id
            )
            db.add(alarm)
    
    async def generate_telemetry(self, db: Session, robot: AmrRobot):
        """Generate telemetry record for robot"""
        
        # Determine velocity based on status
        if robot.current_status == "Active":
            velocity = random.uniform(0.5, settings.ROBOT_MOVEMENT_SPEED)
            acceleration = random.uniform(-0.3, 0.3)
        else:
            velocity = 0.0
            acceleration = 0.0
        
        # Random error code (low probability)
        error_code = None
        if random.random() < 0.02:  # 2% chance of error
            error_code = f"ERR-{random.randint(100, 999)}"
        
        telemetry = TelemetryRecord(
            id=f"telem-{uuid.uuid4().hex[:8]}",
            timestamp=datetime.utcnow(),
            position_id=robot.current_position_id,
            velocity=velocity,
            acceleration=acceleration,
            battery_level=robot.battery_level,
            error_code=error_code,
            robot_id=robot.id
        )
        db.add(telemetry)


# Global simulator instance
simulator = RobotSimulator()


async def start_simulator():
    """Start the simulator as background task"""
    await simulator.start()


def stop_simulator():
    """Stop the simulator"""
    simulator.stop()
