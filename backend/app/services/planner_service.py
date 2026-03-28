from sqlalchemy.orm import Session
from app.models.amr_robot import AmrRobot
from app.models.mission import Mission
from typing import Optional

def find_best_robot_for_mission(db: Session, mission: Mission) -> Optional[AmrRobot]:
    """
    Finds the best available robot for a given mission.

    Args:
        db (Session): The database session.
        mission (Mission): The mission to be assigned.

    Returns:
        Optional[AmrRobot]: The best suited robot, or None if no robot is available.
    """
    # For now, the logic is simple: find the first idle robot.
    # In the future, this can be expanded to consider location, battery, etc.
    
    idle_robots = db.query(AmrRobot).filter(AmrRobot.current_status == "Idle").all()
    
    if not idle_robots:
        return None
        
    # Simple strategy: return the first available idle robot.
    best_robot = idle_robots[0]
    
    return best_robot

class PlannerService:
    def __init__(self, db: Session):
        self.db = db

    def assign_mission_to_best_robot(self, mission: Mission) -> Optional[AmrRobot]:
        """
        Finds the best robot and assigns the mission to it.

        Args:
            mission (Mission): The mission to be assigned.

    Returns:
        Optional[AmrRobot]: The robot that was assigned the mission, or None.
        """
        best_robot = find_best_robot_for_mission(self.db, mission)
        
        if best_robot:
            # Use the existing method in the robot model to assign the mission
            success = best_robot.assign_mission(mission)
            if success:
                self.db.commit()
                self.db.refresh(best_robot)
                self.db.refresh(mission)
                return best_robot
        
        return None
