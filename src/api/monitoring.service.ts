/**
 * Monitoring API Service
 * API calls for instance monitoring
 */

import { apiClient } from './client';
import type {
  InstanceMonitoring,
  MonitoringStats,
  InstanceMonitoringDetail,
  MonitoringListParams,
} from '@/types/monitoring.types';
import type { PaginatedApiResponse } from '@/types';

class MonitoringService {
  private readonly basePath = '/monitoring';

  /**
   * Get monitoring statistics
   */
  async getStats(): Promise<MonitoringStats> {
    const response: any = await apiClient.get(`${this.basePath}/stats`);
    return response.data;
  }

  /**
   * Get all instance monitoring data with pagination
   */
  async getAll(params?: MonitoringListParams): Promise<PaginatedApiResponse<InstanceMonitoring>> {
    const response: any = await apiClient.get(this.basePath, { params });
    return response.data;
  }

  /**
   * Get monitoring detail for specific instance
   */
  async getByInstanceId(instanceId: string): Promise<InstanceMonitoringDetail> {
    const response: any = await apiClient.get(`${this.basePath}/instance/${instanceId}`);
    return response.data;
  }

  /**
   * Force refresh monitoring data for specific instance
   */
  async refreshInstance(instanceId: string): Promise<InstanceMonitoring> {
    const response: any = await apiClient.post(`${this.basePath}/instance/${instanceId}/refresh`);
    return response.data;
  }

  /**
   * Force refresh all instances
   */
  async refreshAll(): Promise<void> {
    await apiClient.post(`${this.basePath}/refresh-all`);
  }
}

export const monitoringService = new MonitoringService();
