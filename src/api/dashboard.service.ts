/**
 * Dashboard API Service
 * Handles dashboard-related API calls
 */

import { apiClient } from './client';
import { ENDPOINTS } from '@/config/api.config';
import type { DashboardStats } from '@/types/dashboard.types';
import type { RecentActivitiesResponse } from '@/types/activity.types';
import type { ApiResponse } from '@/types';

export const dashboardService = {
  /**
   * Get dashboard statistics
   */
  getStats: async () => {
    return apiClient.get<ApiResponse<DashboardStats>>(ENDPOINTS.DASHBOARD.STATS);
  },

  /**
   * Get recent activities from audit logs (superadmin actions)
   */
  getRecentActivities: async (limit: number = 10) => {
    return apiClient.get<ApiResponse<RecentActivitiesResponse>>(
      ENDPOINTS.INSTANCES.ACTIVITIES,
      { params: { limit } }
    );
  },
};
