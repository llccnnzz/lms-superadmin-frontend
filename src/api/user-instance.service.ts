/**
 * User Instance API Service
 * API calls for user instance management
 */

import { apiClient } from './client';
import type {
  UserInstance,
  LMSUser,
  AssignUserInstanceRequest,
  UpdateUserInstanceRequest,
  UserInstanceListParams,
  CreateRemoteAdminRequest,
  CreateRemoteAdminResponse,
} from '@/types/user-instance.types';
import type { PaginatedApiResponse } from '@/types';

class UserInstanceService {
  private readonly basePath = '/user-instances';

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
   * Update user instance
   */
  async update(id: string, data: UpdateUserInstanceRequest) {
    const response = await apiClient.put(`${this.basePath}/${id}`, data);
    return response.data as unknown as UserInstance;
  }

  // ===== METHODS FOR SSH INJECTION PATTERN =====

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

  /**
   * Create new admin in remote LMS instance via Artisan command
   * POST /api/v1/instances/:instanceId/admins/create
   */
  async createRemoteAdmin(instanceId: string, data: CreateRemoteAdminRequest) {
    const response = await apiClient.post(`/instances/${instanceId}/admins/create`, data);
    return response.data as unknown as CreateRemoteAdminResponse;
  }
}

export const userInstanceService = new UserInstanceService();
