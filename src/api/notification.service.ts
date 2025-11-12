/**
 * Notification API Service
 * Handles all notification-related API calls
 */

import { apiClient } from './client';
import { ENDPOINTS } from '@/config/api.config';
import type { PaginationParams } from '@/types/api.types';

export const notificationService = {
  /**
   * Get recent notifications for navbar panel (15 items, no pagination)
   */
  getRecentNotifications: async () => {
    return apiClient.get(ENDPOINTS.NOTIFICATIONS.RECENT);
  },

  /**
   * Get paginated notifications for notifications page
   */
  getNotifications: async (params?: PaginationParams) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.page_size) queryParams.append('page_size', params.page_size.toString());
    if (params?.search) queryParams.append('search', params.search);

    const url = queryParams.toString()
      ? `${ENDPOINTS.NOTIFICATIONS.BASE}?${queryParams}`
      : ENDPOINTS.NOTIFICATIONS.BASE;

    return apiClient.get(url);
  },

  /**
   * Get unread notification count
   */
  getUnreadCount: async () => {
    return apiClient.get(ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT);
  },

  /**
   * Mark notification as read
   */
  markAsRead: async (id: string): Promise<void> => {
    return apiClient.patch(ENDPOINTS.NOTIFICATIONS.MARK_READ(id));
  },

  /**
   * Mark all notifications as read
   */
  markAllAsRead: async (): Promise<void> => {
    return apiClient.patch(ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ);
  },

  /**
   * Delete notification
   */
  deleteNotification: async (id: string): Promise<void> => {
    return apiClient.delete(ENDPOINTS.NOTIFICATIONS.BY_ID(id));
  },

  /**
   * Delete all notifications
   */
  deleteAllNotifications: async (): Promise<void> => {
    return apiClient.delete(ENDPOINTS.NOTIFICATIONS.DELETE_ALL);
  },
};
