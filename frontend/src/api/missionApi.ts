import apiClient from './client';
import {
  Mission,
  MissionListResponse,
  MissionProgress,
  TaskTemplateListResponse
} from '../types/mission.types';

export const missionApi = {
  getAllMissions: async (params?: {
    status?: string;
    robot_id?: string;
  }): Promise<MissionListResponse> => {
    const response = await apiClient.get('/missions/', { params });
    return response.data;
  },

  getMission: async (missionId: string): Promise<Mission> => {
    const response = await apiClient.get(`/missions/${missionId}`);
    return response.data;
  },

  createMission: async (data: Partial<Mission>): Promise<Mission> => {
    const response = await apiClient.post('/missions/', data);
    return response.data;
  },

  assignMissionToBestRobot: async (data: Partial<Mission>): Promise<Mission> => {
    const response = await apiClient.post('/missions/assign-best', data);
    return response.data;
  },

  updateMission: async (missionId: string, data: Partial<Mission>): Promise<Mission> => {
    const response = await apiClient.patch(`/missions/${missionId}`, data);
    return response.data;
  },

  cancelMission: async (missionId: string): Promise<Mission> => {
    const response = await apiClient.post(`/missions/${missionId}/cancel`);
    return response.data;
  },

  startMission: async (missionId: string): Promise<Mission> => {
    const response = await apiClient.post(`/missions/${missionId}/start`);
    return response.data;
  },

  getMissionProgress: async (missionId: string): Promise<MissionProgress> => {
    const response = await apiClient.get(`/missions/${missionId}/progress`);
    return response.data;
  },

  getTaskTemplates: async (): Promise<TaskTemplateListResponse> => {
    const response = await apiClient.get('/missions/templates');
    return response.data;
  },

  sendGoal: async (params: {
    robot_id: string;
    target_waypoint_id: string;
    priority?: number;
    max_speed?: number;
    estimated_duration_minutes?: number | null;
  }): Promise<Mission> => {
    const missionId = `goal-${params.robot_id}-${Date.now()}`;
    const payload: Partial<Mission> = {
      id: missionId,
      status: 'Assigned',
      priority: params.priority ?? 5,
      max_speed: params.max_speed ?? 1.5,
      estimated_duration_minutes: params.estimated_duration_minutes ?? 5,
      robot_id: params.robot_id,
      steps: [
        {
          sequence_no: 1,
          target_waypoint_id: params.target_waypoint_id,
          action_type: 'GO_TO_WAYPOINT',
          completed: false
        }
      ] as any
    };
    const response = await apiClient.post('/missions/', payload);
    return response.data;
  },

  startPatrol: async (params: {
    robot_id: string;
    waypoint_ids: string[];
    priority?: number;
    max_speed?: number;
    estimated_duration_minutes?: number | null;
  }): Promise<Mission> => {
    const missionId = `patrol-${params.robot_id}-${Date.now()}`;
    const steps = params.waypoint_ids.map((id, index) => ({
      sequence_no: index + 1,
      target_waypoint_id: id,
      action_type: 'PATROL_WAYPOINT',
      completed: false
    }));
    const payload: Partial<Mission> = {
      id: missionId,
      status: 'Assigned',
      priority: params.priority ?? 6,
      max_speed: params.max_speed ?? 1.2,
      estimated_duration_minutes: params.estimated_duration_minutes ?? 10,
      robot_id: params.robot_id,
      steps: steps as any
    };
    const response = await apiClient.post('/missions/', payload);
    return response.data;
  }
};
