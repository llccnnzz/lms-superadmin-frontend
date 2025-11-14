/**
 * User Instance API Service
 * API calls for user instance management
 */

import { apiClient } from './client';
import type {
  UserInstance,
  LMSUser,
  AssignUserInstanceRequest,
  CreateUserInstanceRequest,
  UpdateUserInstanceRequest,
  UserInstanceListParams,
} from '@/types/user-instance.types';
import type { PaginatedApiResponse } from '@/types';

class UserInstanceService {
  private readonly basePath = '/user-instances';

  /**
   * Create a new user instance
   */
  async create(data: CreateUserInstanceRequest) {
    const response = await apiClient.post(this.basePath, data);
    return response.data as unknown as UserInstance;
  }

  /**
   * Get all user instances with pagination and search
   */
  async getAll(params?: UserInstanceListParams) {
    const response = await apiClient.get(this.basePath, { params });
    return response as unknown as PaginatedApiResponse<UserInstance>;
  }

  /**
   * Get user instance by ID
   */
  async getById(id: string) {
    const response = await apiClient.get(`${this.basePath}/${id}`);
    return response.data as unknown as UserInstance;
  }

  /**
   * Get user instance by instance ID
   */
  async getByInstanceId(instanceId: string) {
    const response = await apiClient.get(`${this.basePath}/instance/${instanceId}`);
    return response.data as unknown as UserInstance;
  }

  /**
   * Update user instance
   */
  async update(id: string, data: UpdateUserInstanceRequest) {
    const response = await apiClient.put(`${this.basePath}/${id}`, data);
    return response.data as unknown as UserInstance;
  }

  /**
   * Delete user instance
   */
  async delete(id: string) {
    await apiClient.delete(`${this.basePath}/${id}`);
  }

  /**
   * Toggle user instance active status
   */
  async toggleStatus(id: string, isActive: boolean) {
    // Backend might need a specific endpoint for this
    // For now, we'll use update
    const response = await apiClient.patch(`${this.basePath}/${id}/status`, { is_active: isActive });
    return response.data as unknown as UserInstance;
  }

  // ===== NEW METHODS FOR SSH INJECTION PATTERN =====

  /**
   * Fetch available users from LMS instance via SSH
   * GET /api/v1/instances/:instanceId/users
   */
  async fetchInstanceUsers(instanceId: string) {
    const response = await apiClient.get(`/instances/${instanceId}/users`);
    return response.data as unknown as LMSUser[];
  }

  /**
   * Assign user as instance administrator
   * POST /api/v1/instances/:instanceId/admins
   */
  async assignAdmin(instanceId: string, data: AssignUserInstanceRequest) {
    const response = await apiClient.post(`/instances/${instanceId}/admins`, data);
    return response.data as unknown as UserInstance;
  }

  /**
   * Get all admins for an instance
   * GET /api/v1/instances/:instanceId/admins
   */
  async getInstanceAdmins(instanceId: string) {
    const response = await apiClient.get(`/instances/${instanceId}/admins`);
    return response.data as unknown as UserInstance[];
  }

  /**
   * Remove admin from instance
   * DELETE /api/v1/instances/:instanceId/admins/:lmsUserId
   */
  async removeAdmin(instanceId: string, lmsUserId: number) {
    await apiClient.delete(`/instances/${instanceId}/admins/${lmsUserId}`);
  }
}

export const userInstanceService = new UserInstanceService();
