// Robot status colors
export const ROBOT_STATUS_COLORS = {
  Idle: '#9e9e9e',
  Active: '#2196f3',
  Charging: '#ffc107',
  Maintenance: '#ff9800',
  Error: '#f44336',
};

// Alarm severity colors
export const ALARM_SEVERITY_COLORS = {
  Critical: '#f44336',
  Warning: '#ff9800',
  Info: '#2196f3',
};

// Mission status colors
export const MISSION_STATUS_COLORS = {
  Planned: '#9e9e9e',
  Assigned: '#2196f3',
  InProgress: '#ff9800',
  Completed: '#4caf50',
  Cancelled: '#f44336',
};

// Battery level colors
export const getBatteryColor = (level: number): string => {
  if (level > 50) return '#4caf50'; // Green
  if (level > 20) return '#ffc107'; // Yellow
  return '#f44336'; // Red
};

// Zone type colors (for map visualization)
export const ZONE_TYPE_COLORS = {
  Storage: 'rgba(33, 150, 243, 0.2)',
  LoadingDock: 'rgba(76, 175, 80, 0.2)',
  Restricted: 'rgba(244, 67, 54, 0.3)',
  Charging: 'rgba(255, 193, 7, 0.2)',
};

// Polling interval (milliseconds)
export const POLLING_INTERVAL = 3000;
