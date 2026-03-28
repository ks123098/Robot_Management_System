import apiClient from './client';
import { User, Role } from '../types/user.types';

export interface CreateUserDto {
    username: string;
    full_name: string;
    password: string;
    role_id: string;
}

export interface UpdateUserDto {
    username?: string;
    full_name?: string;
    password?: string;
    role_id?: string;
}

export const userApi = {
    // Get all users
    getUsers: async (): Promise<User[]> => {
        const response = await apiClient.get<User[]>('/users/');
        return response.data;
    },

    // Create user
    createUser: async (data: CreateUserDto): Promise<User> => {
        // We pass ID as empty string or ignore it since backend generates it, 
        // but the backend schema might still expect 'id' if I didn't remove it from UserCreate.
        // Let's check the schema again.
        // I left `id` in `UserCreate` in backend/schemas/user_schemas.py.
        // So I need to send a dummy ID or update the schema.
        // Sending dummy ID 'new' is safer for now without changing backend schema types again.
        const payload = { ...data, id: 'new' };
        const response = await apiClient.post<User>('/users/', payload);
        return response.data;
    },

    // Update user
    updateUser: async (id: string, data: UpdateUserDto): Promise<User> => {
        const response = await apiClient.put<User>(`/users/${id}`, data);
        return response.data;
    },

    // Delete user
    deleteUser: async (id: string): Promise<void> => {
        await apiClient.delete(`/users/${id}`);
    },

    // Get roles
    getRoles: async (): Promise<Role[]> => {
        const response = await apiClient.get<Role[]>('/users/roles/all');
        return response.data;
    }
};
