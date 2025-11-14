/**
 * Monitoring Hooks
 * React Query hooks for instance monitoring
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { monitoringService } from '@/api/monitoring.service';
import { toast } from 'sonner';
import type {
  MonitoringStats,
  InstanceMonitoring,
  InstanceMonitoringDetail,
  MonitoringListParams,
} from '@/types/monitoring.types';
import type { PaginatedApiResponse } from '@/types';

/**
 * Get monitoring statistics
 */
export function useMonitoringStats() {
  return useQuery<MonitoringStats>({
    queryKey: ['monitoring-stats'],
    queryFn: async () => {
      const response = await monitoringService.getStats();
      return response;
    },
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Auto-refresh every 60 seconds
    retry: false, // Don't retry on error to prevent loops
    refetchOnWindowFocus: false, // Disable auto-refetch on window focus to prevent error loops
  });
}

/**
 * Get all instance monitoring data with pagination
 */
export function useMonitoring(params: MonitoringListParams) {
  return useQuery<PaginatedApiResponse<InstanceMonitoring>>({
    queryKey: ['monitoring', params],
    queryFn: async () => {
      const response = await monitoringService.getAll(params);
      return response;
    },
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Auto-refresh every 60 seconds
    refetchOnMount: true,
    refetchOnWindowFocus: false, // Disable auto-refetch on window focus to prevent error loops
    retry: false, // Don't retry on error to prevent loops
  });
}

/**
 * Get monitoring detail for specific instance
 */
export function useInstanceMonitoring(instanceId: string) {
  return useQuery<InstanceMonitoringDetail>({
    queryKey: ['monitoring', 'instance', instanceId],
    queryFn: async () => {
      const response = await monitoringService.getByInstanceId(instanceId);
      return response;
    },
    enabled: !!instanceId,
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Auto-refresh every 60 seconds
  });
}

/**
 * Refresh monitoring data for specific instance
 */
export function useRefreshInstanceMonitoring() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (instanceId: string) => {
      const response = await monitoringService.refreshInstance(instanceId);
      return response;
    },
    onSuccess: async () => {
      // Refetch monitoring data
      await queryClient.refetchQueries({ queryKey: ['monitoring'] });
      await queryClient.refetchQueries({ queryKey: ['monitoring-stats'] });
      toast.success('Monitoring data refreshed successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to refresh monitoring data');
    },
  });
}

/**
 * Refresh all instances monitoring data
 */
export function useRefreshAllMonitoring() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await monitoringService.refreshAll();
    },
    onSuccess: async () => {
      // Refetch monitoring data
      await queryClient.refetchQueries({ queryKey: ['monitoring'] });
      await queryClient.refetchQueries({ queryKey: ['monitoring-stats'] });
      toast.success('All monitoring data refreshed successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to refresh monitoring data');
    },
  });
}
