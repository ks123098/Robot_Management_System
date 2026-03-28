export interface Mission {
  id: string;
  created_at: string;
  status: MissionStatus;
  priority: number;
  max_speed: number;
  estimated_duration_minutes: number | null;
  robot_id: string | null;
  route_id: string | null;
  steps: MissionStep[];
}

export type MissionStatus = "Planned" | "Assigned" | "InProgress" | "Completed" | "Cancelled";

export interface MissionStep {
  id: string;
  sequence_no: number;
  target_waypoint_id: string;
  action_type: string;
  completed: boolean;
  mission_id: string;
}

export interface MissionListResponse {
  missions: Mission[];
  total: number;
}

export interface MissionProgress {
  mission_id: string;
  status: MissionStatus;
  total_steps: number;
  completed_steps: number;
  progress_percentage: number;
}

export interface TaskTemplateStep {
  id: string;
  sequence_no: number;
  target_waypoint_id: string;
  action_type: string;
}

export interface TaskTemplate {
  id: string;
  name: string;
  mission_type: string;
  priority: number;
  max_speed: number;
  estimated_duration_minutes: number | null;
  description?: string | null;
  route_id: string | null;
  is_active: boolean;
  steps: TaskTemplateStep[];
}

export interface TaskTemplateListResponse {
  templates: TaskTemplate[];
  total: number;
}
