"""
Mock data generator for RMS
Creates realistic test data for all entities
"""
from faker import Faker
from datetime import datetime, timedelta
from typing import List, Tuple
import random
import uuid

from app.database import SessionLocal
from app.models import (
    AmrRobot, Mission, MissionStep, NavigationRoute, Waypoint, Zone, MapLayout,
    TelemetryRecord, User, Role, Alarm, ChargingStation, SystemConfig
)

fake = Faker()


def generate_id(prefix: str = "") -> str:
    """Generate unique ID"""
    return f"{prefix}{uuid.uuid4().hex[:8]}" if prefix else str(uuid.uuid4())


def create_roles(db: SessionLocal) -> dict:
    """Create default roles"""
    roles_data = {
        "operator": {
            "name": "Operator",
            "description": "Fleet operator with mission management permissions",
            "permissions": ["view_fleet", "create_mission", "modify_mission", "view_reports"]
        },
        "engineer": {
            "name": "MaintenanceEngineer",
            "description": "Maintenance engineer with alarm and maintenance permissions",
            "permissions": ["view_fleet", "handle_alarms", "manage_maintenance", "view_telemetry"]
        },
        "admin": {
            "name": "SystemAdmin",
            "description": "System administrator with full permissions",
            "permissions": ["view_fleet", "create_mission", "modify_mission", "view_reports", 
                          "handle_alarms", "manage_maintenance", "manage_users", "configure_system"]
        }
    }
    
    roles = {}
    for key, data in roles_data.items():
        # Check if role already exists
        existing_role = db.query(Role).filter(Role.name == data["name"]).first()
        if existing_role:
            roles[key] = existing_role
            continue
            
        role = Role(
            id=generate_id("role-"),
            name=data["name"],
            description=data["description"],
            permissions=data["permissions"]
        )
        db.add(role)
        roles[key] = role
    
    db.commit()
    print(f"[OK] Created/Found {len(roles)} roles")
    return roles


def create_users(db: SessionLocal, roles: dict) -> List[User]:
    """Create default users"""
    users_data = [
        {"username": "operator@rms.com", "full_name": "John Operator", "role": "operator", "password": "pass123"},
        {"username": "engineer@rms.com", "full_name": "Sarah Engineer", "role": "engineer", "password": "pass123"},
        {"username": "admin@rms.com", "full_name": "Admin User", "role": "admin", "password": "pass123"},
    ]
    
    users = []
    for data in users_data:
        # Check if user already exists
        existing_user = db.query(User).filter(User.username == data["username"]).first()
        if existing_user:
            users.append(existing_user)
            continue
            
        user = User(
            id=generate_id("user-"),
            username=data["username"],
            password_hash=User.hash_password(data["password"]),
            full_name=data["full_name"],
            role_id=roles[data["role"]].id
        )
        db.add(user)
        users.append(user)
    
    db.commit()
    print(f"[OK] Created/Found {len(users)} users")
    return users


def create_system_config(db: SessionLocal) -> SystemConfig:
    """Create system configuration"""
    # Check if config already exists
    existing_config = db.query(SystemConfig).filter(SystemConfig.id == "config-main").first()
    if existing_config:
        print(f"[OK] Found existing system config")
        return existing_config
        
    config = SystemConfig(
        id="config-main",
        max_global_speed=2.5,
        min_battery_level_for_mission=20.0,
        telemetry_interval_seconds=3
    )
    db.add(config)
    db.commit()
    print(f"[OK] Created system config")
    return config


def create_map_layout(db: SessionLocal) -> Tuple[MapLayout, List[Zone], List[Waypoint]]:
    """Create map layout from YAML file"""
    from app.services.map_loader import load_map_from_file
    import os
    
    # Get path to YAML file
    yaml_path = os.path.join(os.path.dirname(__file__), '..', '..', 'maps', 'warehouse_map.yaml')
    
    try:
        map_layout = load_map_from_file(db, yaml_path)
        
        # Get zones and waypoints
        zones = db.query(Zone).filter(Zone.map_layout_id == map_layout.id).all()
        waypoints = db.query(Waypoint).filter(Waypoint.map_layout_id == map_layout.id).all()
        
        return map_layout, zones, waypoints
        
    except FileNotFoundError:
        print("[WARN]  YAML map file not found, creating simple map...")
        # Fallback: create simple map
        map_layout = MapLayout(
            id="map-main",
            name="Main Facility Layout",
            created_at=datetime.utcnow()
        )
        db.add(map_layout)
        
        # Create single zone
        zone = Zone(
            id="zone-warehouse",
            name="Warehouse",
            type="Storage",
            max_allowed_speed=2.0,
            restricted=False,
            map_layout_id=map_layout.id
        )
        db.add(zone)
        
        # Create few waypoints
        waypoints = []
        for i in range(5):
            waypoint = Waypoint(
                id=f"wp-{i+1:03d}",
                x=float(5 + i * 5),
                y=float(10),
                orientation_deg=0.0,
                zone_id=zone.id,
                map_layout_id=map_layout.id
            )
            db.add(waypoint)
            waypoints.append(waypoint)
        
        db.commit()
        return map_layout, [zone], waypoints


def create_charging_stations(db: SessionLocal, waypoints: List[Waypoint], zones: List[Zone]) -> List[ChargingStation]:
    """Create charging stations"""
    charging_zone = next((z for z in zones if z.type == "Charging"), None)
    charging_waypoints = [wp for wp in waypoints if wp.zone_id == charging_zone.id][:2]
    
    stations = []
    for i, wp in enumerate(charging_waypoints):
        station = ChargingStation(
            id=f"cs-{i+1:03d}",
            location_id=wp.id,
            capacity=2,
            current_robots=[]
        )
        db.add(station)
        stations.append(station)
    
    db.commit()
    print(f"[OK] Created {len(stations)} charging stations")
    return stations


def create_robots(db: SessionLocal, waypoints: List[Waypoint]) -> List[AmrRobot]:
    """Create AMR robots"""
    robots_data = [
        {"name": "AMR-001", "status": "Active", "battery": 85.0},
        {"name": "AMR-002", "status": "Charging", "battery": 45.0},
        {"name": "AMR-003", "status": "Idle", "battery": 92.0},
    ]
    
    robots = []
    for data in robots_data:
        robot = AmrRobot(
            id=generate_id("robot-"),
            name=data["name"],
            current_status=data["status"],
            battery_level=data["battery"],
            current_position_id=random.choice(waypoints).id
        )
        db.add(robot)
        robots.append(robot)
    
    db.commit()
    print(f"[OK] Created {len(robots)} robots")
    return robots


def create_navigation_routes(db: SessionLocal, waypoints: List[Waypoint]) -> List[NavigationRoute]:
    """Create navigation routes"""
    routes = []
    
    # Route 1: Simple 2-waypoint route
    route1 = NavigationRoute(id="route-001", length_meters=0.0)
    db.add(route1)
    
    # Route 2: Complex 5-waypoint route
    route2 = NavigationRoute(id="route-002", length_meters=0.0)
    db.add(route2)
    
    routes = [route1, route2]
    db.commit()
    
    print(f"[OK] Created {len(routes)} navigation routes")
    return routes


def create_missions(db: SessionLocal, robots: List[AmrRobot], routes: List[NavigationRoute], 
                   waypoints: List[Waypoint]) -> List[Mission]:
    """Create missions"""
    missions_data = [
        {
            "status": "InProgress", 
            "priority": 8, 
            "robot": robots[0], 
            "route": routes[1],
            "steps": 5
        },
        {
            "status": "Planned", 
            "priority": 5, 
            "robot": None, 
            "route": routes[0],
            "steps": 2
        },
        {
            "status": "Completed", 
            "priority": 7, 
            "robot": robots[2], 
            "route": None,
            "steps": 3
        },
    ]
    
    missions = []
    for i, data in enumerate(missions_data):
        mission = Mission(
            id=f"mission-{i+1:03d}",
            created_at=datetime.utcnow() - timedelta(hours=random.randint(0, 24)),
            status=data["status"],
            priority=data["priority"],
            max_speed=random.uniform(1.0, 2.0),
            estimated_duration_minutes=random.uniform(5, 30),
            route_id=data["route"].id if data["route"] else None,
            robot_id=data["robot"].id if data["robot"] else None
        )
        db.add(mission)
        
        # Create mission steps
        for step_num in range(data["steps"]):
            step = MissionStep(
                id=generate_id("step-"),
                sequence_no=step_num + 1,
                target_waypoint_id=random.choice(waypoints).id,
                action_type=random.choice(["Navigate", "Pickup", "Dropoff"]),
                completed=data["status"] == "Completed" or (step_num < 2 and data["status"] == "InProgress"),
                mission_id=mission.id
            )
            db.add(step)
        
        missions.append(mission)
        
        # Update robot's current mission
        if data["robot"] and data["status"] == "InProgress":
            data["robot"].current_mission_id = mission.id
    
    db.commit()
    print(f"[OK] Created {len(missions)} missions with steps")
    return missions


def create_telemetry_records(db: SessionLocal, robots: List[AmrRobot], waypoints: List[Waypoint]) -> List[TelemetryRecord]:
    """Create telemetry records"""
    records = []
    
    for robot in robots:
        # Create 10 recent telemetry records for each robot
        for i in range(10):
            record = TelemetryRecord(
                id=generate_id("telem-"),
                timestamp=datetime.utcnow() - timedelta(seconds=i * 30),
                position_id=random.choice(waypoints).id,
                velocity=random.uniform(0, 2.0) if robot.current_status == "Active" else 0.0,
                acceleration=random.uniform(-0.5, 0.5) if robot.current_status == "Active" else 0.0,
                battery_level=max(20.0, robot.battery_level - i * 0.5),
                error_code=None if random.random() > 0.1 else f"ERR-{random.randint(100, 999)}",
                robot_id=robot.id
            )
            db.add(record)
            records.append(record)
    
    db.commit()
    print(f"[OK] Created {len(records)} telemetry records")
    return records


def create_alarms(db: SessionLocal, robots: List[AmrRobot]) -> List[Alarm]:
    """Create alarms"""
    alarms_data = [
        {"severity": "Warning", "message": "Low battery level", "robot": robots[1], "active": True},
        {"severity": "Info", "message": "Obstacle detected and cleared", "robot": robots[0], "active": False},
        {"severity": "Critical", "message": "Communication timeout", "robot": robots[0], "active": False},
    ]
    
    alarms = []
    for data in alarms_data:
        alarm = Alarm(
            id=generate_id("alarm-"),
            timestamp=datetime.utcnow() - timedelta(minutes=random.randint(5, 120)),
            severity=data["severity"],
            message=data["message"],
            is_active=data["active"],
            robot_id=data["robot"].id
        )
        db.add(alarm)
        alarms.append(alarm)
    
    db.commit()
    print(f"[OK] Created {len(alarms)} alarms")
    return alarms


def seed_database():
    """Main function to seed database with mock data"""
    # First, create all tables
    from app.database import init_db
    print("[+] Creating database tables...")
    init_db()
    print("[OK] Database tables created")
    
    db = SessionLocal()
    
    try:
        print("[+] Starting database seeding...")
        
        # Create all entities in correct order
        roles = create_roles(db)
        users = create_users(db, roles)
        config = create_system_config(db)
        map_layout, zones, waypoints = create_map_layout(db)
        charging_stations = create_charging_stations(db, waypoints, zones)
        robots = create_robots(db, waypoints)
        routes = create_navigation_routes(db, waypoints)
        missions = create_missions(db, robots, routes, waypoints)
        telemetry = create_telemetry_records(db, robots, waypoints)
        alarms = create_alarms(db, robots)
        
        print("[OK] Database seeding completed successfully!")
        print(f"\n[*] Summary:")
        print(f"   - Users: {len(users)}")
        print(f"   - Robots: {len(robots)}")
        print(f"   - Missions: {len(missions)}")
        print(f"   - Waypoints: {len(waypoints)}")
        print(f"   - Zones: {len(zones)}")
        print(f"   - Telemetry Records: {len(telemetry)}")
        print(f"   - Alarms: {len(alarms)}")
        
    except Exception as e:
        print(f"[ERROR] Error seeding database: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()

