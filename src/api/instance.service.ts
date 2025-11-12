/**
 * Instance API Service
 * Handles all instance-related API calls
 */

import { apiClient } from './client';
import { ENDPOINTS } from '@/config/api.config';
import type {
  Instance,
  CreateInstanceRequest,
  UpdateInstanceRequest,
  InstanceStats,
  InstancesListParams,
  InstanceLog,
} from '@/types/instance.types';
import type { ApiResponse, PaginatedApiResponse } from '@/types';

export const instanceService = {
  /**
   * Get instance statistics
   */
  getStats: async () => {
    return apiClient.get<ApiResponse<InstanceStats>>(ENDPOINTS.INSTANCES.STATS);
  },

  /**
   * Get all instances with pagination and search
   */
  getInstances: async (params: InstancesListParams) => {
    return apiClient.get<PaginatedApiResponse<Instance>>(ENDPOINTS.INSTANCES.LIST, { params });
  },

  /**
   * Get instance by ID
   */
  getInstanceById: async (id: string) => {
    return apiClient.get<ApiResponse<Instance>>(ENDPOINTS.INSTANCES.BY_ID(id));
  },

  /**
   * Create new instance
   */
  createInstance: async (data: CreateInstanceRequest) => {
    return apiClient.post<ApiResponse<Instance>>(ENDPOINTS.INSTANCES.CREATE, data);
  },

  /**
   * Update instance
   */
  updateInstance: async (id: string, data: UpdateInstanceRequest) => {
    return apiClient.put<ApiResponse<Instance>>(ENDPOINTS.INSTANCES.BY_ID(id), data);
  },

  /**
   * Delete instance
   */
  deleteInstance: async (id: string) => {
    return apiClient.delete<ApiResponse<null>>(ENDPOINTS.INSTANCES.BY_ID(id));
  },

  /**
   * Upload instance logo
   */
  uploadLogo: async (id: string, formData: FormData) => {
    return apiClient.post<ApiResponse<Instance>>(ENDPOINTS.INSTANCES.LOGO(id), formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  /**
   * Check instance health
   */
  checkHealth: async (id: string) => {
    return apiClient.get<ApiResponse<{ instance_id: string; status: string; healthy: boolean }>>(
      ENDPOINTS.INSTANCES.HEALTH(id)
    );
  },

  /**
   * Get instance logs
   */
  getLogs: async (id: string, lines: number = 50) => {
    return apiClient.get<ApiResponse<InstanceLog[]>>(ENDPOINTS.INSTANCES.LOGS(id), {
      params: { lines },
    });
  },

};
