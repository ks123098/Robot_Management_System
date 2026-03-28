import apiClient from './client';
import { NavigationRoute } from '../types/navigation.types';

export const navigationApi = {
  getAllRoutes: async (): Promise<NavigationRoute[]> => {
    const response = await apiClient.get('/routes/');
    return response.data;
  },

  getRoute: async (routeId: string): Promise<NavigationRoute> => {
    const response = await apiClient.get(`/routes/${routeId}`);
    return response.data;
  },

  createRoute: async (data: Partial<NavigationRoute>): Promise<NavigationRoute> => {
    const response = await apiClient.post('/routes/', data);
    return response.data;
  },

  updateRoute: async (routeId: string, data: Partial<NavigationRoute>): Promise<NavigationRoute> => {
    const response = await apiClient.put(`/routes/${routeId}`, data);
    return response.data;
  },

  deleteRoute: async (routeId: string): Promise<void> => {
    await apiClient.delete(`/routes/${routeId}`);
  },
};
