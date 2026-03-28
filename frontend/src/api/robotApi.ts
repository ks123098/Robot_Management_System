import apiClient from './client';
import { Robot, RobotListResponse, RobotPosition } from '../types/robot.types';
import { TelemetryListResponse } from '../types/telemetry.types';

export const robotApi = {
  getAllRobots: async (): Promise<RobotListResponse> => {
    const response = await apiClient.get('/robots/');
    return response.data;
  },

  getRobot: async (robotId: string): Promise<Robot> => {
    const response = await apiClient.get(`/robots/${robotId}`);
    return response.data;
  },

  getRobotTelemetry: async (robotId: string, limit = 50): Promise<TelemetryListResponse> => {
    const response = await apiClient.get(`/robots/${robotId}/telemetry`, {
      params: { limit },
    });
    return response.data;
  },

  getRobotPosition: async (robotId: string): Promise<RobotPosition> => {
    const response = await apiClient.get(`/robots/${robotId}/position`);
    return response.data;
  },

  updateRobot: async (robotId: string, data: Partial<Robot>): Promise<Robot> => {
    const response = await apiClient.patch(`/robots/${robotId}`, data);
    return response.data;
  },
};
