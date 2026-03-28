export interface Alarm {
  id: string;
  timestamp: string;
  severity: AlarmSeverity;
  message: string;
  is_active: boolean;
  robot_id: string | null;
}

export type AlarmSeverity = "Critical" | "Warning" | "Info";

export interface AlarmSummary {
  total: number;
  active: number;
  critical: number;
}
