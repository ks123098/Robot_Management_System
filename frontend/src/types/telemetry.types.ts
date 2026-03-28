export interface TelemetryRecord {
  id: string;
  timestamp: string;
  position_id: string | null;
  velocity: number;
  acceleration: number;
  battery_level: number;
  error_code: string | null;
  robot_id: string;
}

export interface TelemetryListResponse {
  records: TelemetryRecord[];
  total: number;
}
