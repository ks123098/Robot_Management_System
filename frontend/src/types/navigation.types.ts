export interface Waypoint {
  id: string;
  x: number;
  y: number;
  orientation_deg: number;
  zone_id?: string;
  map_layout_id?: string;
}

export interface RouteWaypoint {
  waypoint_id: string;
  sequence: number;
  waypoint: Waypoint;
}

export interface NavigationRoute {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  waypoints: RouteWaypoint[];
  length_meters: number;
}
