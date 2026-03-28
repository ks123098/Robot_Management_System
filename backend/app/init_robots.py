"""
Initialize database with robots
"""
from app.database import SessionLocal
from app.models import AmrRobot

def create_robots():
    """Create initial robots in database"""
    db = SessionLocal()
    
    try:
        # Check if robots already exist
        existing_robots = db.query(AmrRobot).count()
        if existing_robots > 0:
            print(f"Robots already exist ({existing_robots} robots)")
            return
        
        # Create 3 robots
        robots_data = [
            {
                'id': 'AMR-001',
                'name': 'AMR-001',
                'current_status': 'Idle',
                'battery_level': 85.0,
                'current_position_id': 'wp-001'
            },
            {
                'id': 'AMR-002',
                'name': 'AMR-002',
                'current_status': 'Idle',
                'battery_level': 92.0,
                'current_position_id': 'wp-007'
            },
            {
                'id': 'AMR-003',
                'name': 'AMR-003',
                'current_status': 'Idle',
                'battery_level': 78.0,
                'current_position_id': 'wp-010'
            }
        ]
        
        for robot_data in robots_data:
            robot = AmrRobot(**robot_data)
            db.add(robot)
            print(f"  Created robot: {robot.name} at {robot.current_position_id} ({robot.battery_level}%)")
        
        db.commit()
        print(f"\nSuccessfully created {len(robots_data)} robots")
        
    except Exception as e:
        print(f"Error creating robots: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == '__main__':
    create_robots()
