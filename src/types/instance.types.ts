/**
 * Instance (school) related types
 */

export type InstanceStatus = 'installing' | 'online' | 'offline' | 'failed';

export interface Instance {
  id: string;
  name: string;
  address: string;
  ip_address: string;
  domain: string;
  ssh_username: string;
  ssh_port?: number;
  status: InstanceStatus;
  logo_url?: string;
  uptime?: string;
  stats_uptime?: number;
  last_health_check_at?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateInstanceRequest {
  name: string;
  address: string;
  ip_address: string;
  domain: string; // Required: user must provide custom domain
  ssh_username: string;
  ssh_private_key: string;
  ssh_port?: string;
  logo?: File;
}

export interface UpdateInstanceRequest {
  name?: string;
  address?: string;
  ip_address?: string;
  domain?: string;
  ssh_username?: string;
  ssh_private_key?: string;
  ssh_port?: string;
}

export interface InstanceStats {
  total: number;
  online: number;
  offline: number;
  installing: number;
  failed: number;
}

export interface InstanceLog {
  id: string;
  instance_id: string;
  instance_name?: string;
  log_type: string;
  content: string;
  fetched_at: string;
}

export interface InstancesListParams {
  page?: number;
  page_size?: number;
  search?: string;
}
