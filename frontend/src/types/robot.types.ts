export interface Robot {
  id: string;
  name: string;
  current_status: RobotStatus;
  battery_level: number;
  current_position_id: string | null;
  current_mission_id: string | null;
}

export type RobotStatus = "Idle" | "Active" | "Charging" | "Maintenance" | "Error";

export interface RobotPosition {
  robot_id: string;
  position: {
    id: string;
    x: number;
    y: number;
    orientation_deg: number;
  } | null;
}

export interface RobotListResponse {
  robots: Robot[];
  total: number;
}
