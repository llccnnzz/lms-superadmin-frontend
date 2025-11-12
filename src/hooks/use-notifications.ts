/**
 * Notifications React Query Hooks
 * Optimized with separate hooks for panel vs page
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '@/api/notification.service';
import { toast } from 'sonner';
import type { PaginationParams } from '@/types/api.types';

/**
 * Hook for navbar panel - Always fetches recent 15 notifications
 * Used in navbar component (always mounted in protected routes)
 */
export function useNotificationsPanel() {
  return useQuery({
    queryKey: ['notifications', 'panel'],
    queryFn: async () => {
      try {
        const response: any = await notificationService.getRecentNotifications();
        return response.data || [];
      } catch (error: any) {
        // 🔄 Fallback: If /recent endpoint not available, try old endpoint
        if (error?.response?.status === 404) {
          console.warn('⚠️ /notifications/recent not found, using fallback...');
          const fallbackResponse: any = await notificationService.getNotifications({ page: 1, page_size: 15 });
          return Array.isArray(fallbackResponse.data) ? fallbackResponse.data : fallbackResponse.data?.data || [];
        }
        throw error;
      }
    },
    staleTime: 30000, // Fresh for 30s
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    retry: 1, // ✅ Only retry once
  });
}

/**
 * Hook for notifications page - Paginated, only fetches when on page
 * Use with enabled: isOnNotificationsPage for conditional fetching
 */
export function useNotifications(
  params?: PaginationParams,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: ['notifications', 'page', params],
    queryFn: async () => {
      const response: any = await notificationService.getNotifications(params);
      return response.data || { data: [], meta: {} };
    },
    staleTime: 60000,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    ...options, // Allow passing enabled, etc.
  });
}

/**
 * Hook to get unread notification count
 * Auto-refetch enabled for badge updates
 */
export function useUnreadCount() {
  return useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: async () => {
      const response: any = await notificationService.getUnreadCount();
      return response.data?.unread_count || response.unread_count || 0;
    },
    staleTime: 60000, // Consider data fresh for 60s
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    // No polling - refetch only on actions ✅
  });
}

/**
 * Hook to mark notification as read
 */
export function useMarkAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationService.markAsRead(id),
    onSuccess: async () => {
      // ✅ Refetch ONLY panel (lightweight)
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      // Page will auto-refetch if mounted
      toast.success('Notification marked as read');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to mark notification as read');
    },
  });
}

/**
 * Hook to mark all notifications as read
 */
export function useMarkAllAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onSuccess: async () => {
      // ✅ Refetch ONLY panel (lightweight)
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      toast.success('All notifications marked as read');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to mark all notifications as read');
    },
  });
}

/**
 * Hook to delete notification
 */
export function useDeleteNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationService.deleteNotification(id),
    onSuccess: async () => {
      // ✅ Refetch ONLY panel (lightweight)
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      toast.success('Notification deleted');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to delete notification');
    },
  });
}

/**
 * Hook to delete all notifications
 */
export function useDeleteAllNotifications() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationService.deleteAllNotifications(),
    onSuccess: async () => {
      // ✅ Refetch ONLY panel (lightweight)
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      toast.success('All notifications deleted');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to delete all notifications');
    },
  });
}
