/**
 * Dashboard API Service
 * Handles dashboard-related API calls
 */

import { apiClient } from './client';
import { ENDPOINTS } from '@/config/api.config';
import type { DashboardStats } from '@/types/dashboard.types';
import type { InstanceActivitiesResponse } from '@/types/activity.types';
import type { ApiResponse } from '@/types';

export const dashboardService = {
  /**
   * Get dashboard statistics
   */
  getStats: async () => {
    return apiClient.get<ApiResponse<DashboardStats>>(ENDPOINTS.DASHBOARD.STATS);
  },

  /**
   * Get recent activities from all instances
   */
  getRecentActivities: async (limit: number = 5) => {
    return apiClient.get<ApiResponse<InstanceActivitiesResponse>>(
      ENDPOINTS.INSTANCES.ACTIVITIES,
      { params: { limit } }
    );
  },
};
