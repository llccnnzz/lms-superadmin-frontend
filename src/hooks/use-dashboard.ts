/**
 * Dashboard Hooks
 * React Query hooks for dashboard data
 */

import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/api/dashboard.service';
import type { DashboardStats } from '@/types/dashboard.types';
import type { InstanceActivitiesResponse } from '@/types/activity.types';

/**
 * Get dashboard statistics
 */
export function useDashboardStats() {
  return useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const response = await dashboardService.getStats();
      return response.data as unknown as DashboardStats;
    },
    staleTime: 30000, // 30 seconds
    refetchOnMount: true,
  });
}

/**
 * Get recent activities from all instances
 */
export function useRecentActivities(limit: number = 5) {
  return useQuery<InstanceActivitiesResponse>({
    queryKey: ['recent-activities', limit],
    queryFn: async () => {
      const response = await dashboardService.getRecentActivities(limit);
      return response.data as unknown as InstanceActivitiesResponse;
    },
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Auto-refresh every 1 minute
    refetchOnMount: true,
  });
}
