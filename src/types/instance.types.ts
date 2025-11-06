/**
 * Instance (school) related types
 */

export type InstanceStatus = 'installing' | 'online' | 'offline';

export interface Instance {
  id: string;
  name: string;
  address: string;
  ip_address: string;
  ssh_username: string;
  ssh_port: number;
  status: InstanceStatus;
  logo_url?: string;
  stats_uptime?: number;
  created_at: string;
  updated_at: string;
}

export interface CreateInstanceRequest {
  name: string;
  address: string;
  ip_address: string;
  ssh_username: string;
  ssh_private_key: string;
  ssh_port?: number;
}

export interface UpdateInstanceRequest {
  name?: string;
  address?: string;
  ip_address?: string;
  ssh_username?: string;
  ssh_private_key?: string;
  ssh_port?: number;
}

export interface InstanceStats {
  total_instances: number;
  active_instances: number;
  inactive_instances: number;
  average_uptime: number;
}

export interface InstanceLog {
  id: string;
  instance_id: string;
  log_type: string;
  message: string;
  created_at: string;
}
