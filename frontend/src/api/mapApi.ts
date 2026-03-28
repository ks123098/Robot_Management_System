import { apiClient } from './client';

export interface Waypoint {
  id: string;
  x: number;
  y: number;
  orientation_deg: number;
  zone_id: string | null;
  map_layout_id: string;
}

export interface Zone {
  id: string;
  name: string;
  type: string;
  max_allowed_speed: number;
  restricted: boolean;
  map_layout_id: string;
}

export interface MapLayout {
  id: string;
  name: string;
  created_at: string;
}

export const mapApi = {
  // Get all waypoints
  getWaypoints: async (): Promise<Waypoint[]> => {
    const response = await apiClient.get('/maps/waypoints');
    return response.data;
  },

  // Get all zones
  getZones: async (): Promise<Zone[]> => {
    const response = await apiClient.get('/maps/zones');
    return response.data;
  },

  // Get all map layouts
  getMapLayouts: async (): Promise<MapLayout[]> => {
    const response = await apiClient.get('/maps/layouts');
    return response.data;
  },

  // Get specific map layout
  getMapLayout: async (layoutId: string): Promise<MapLayout> => {
    const response = await apiClient.get(`/maps/layouts/${layoutId}`);
    return response.data;
  },

  // Create new waypoint
  createWaypoint: async (waypoint: Partial<Waypoint>): Promise<Waypoint> => {
    const response = await apiClient.post('/maps/waypoints', waypoint);
    return response.data;
  },

  // Delete waypoint
  deleteWaypoint: async (waypointId: string): Promise<void> => {
    await apiClient.delete(`/maps/waypoints/${waypointId}`);
  }
};
