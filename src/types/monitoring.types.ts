/**
 * Monitoring Types
 * Type definitions for instance monitoring
 */

export type InstanceStatus = 'online' | 'offline' | 'warning';

export interface InstanceMonitoring {
  id: string;
  instance_id: string;
  instance_name: string;
  ip_address: string;
  status: InstanceStatus;
  uptime_percentage: number;
  last_check_at: string;
  cpu_usage: number;
  memory_usage: number;
  disk_usage: number;
  response_time_ms?: number;
  created_at: string;
  updated_at: string;
}

export interface MonitoringStats {
  total_servers: number;
  online_servers: number;
  offline_servers: number;
  warning_servers: number;
  average_uptime: number;
  average_cpu: number;
  average_memory: number;
  average_disk: number;
}

export interface MonitoringHistoryPoint {
  timestamp: string;
  cpu_usage: number;
  memory_usage: number;
  disk_usage: number;
  response_time_ms: number;
}

export interface InstanceMonitoringDetail extends InstanceMonitoring {
  history: MonitoringHistoryPoint[];
}

export interface MonitoringListParams {
  page?: number;
  page_size?: number;
  status?: InstanceStatus;
  search?: string;
}
