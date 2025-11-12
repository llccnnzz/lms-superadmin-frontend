/**
 * User Instance Types
 * Type definitions for user instances (school admins)
 */

export interface UserInstance {
  id: string;
  instance_id: string;
  instance_name: string;
  email: string;
  name: string;
  role: 'admin' | 'manager';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateUserInstanceRequest {
  instance_id: string;
  email: string;
  name: string;
  password: string;
  role: 'admin' | 'manager';
}

export interface UpdateUserInstanceRequest {
  name?: string;
  email?: string;
  role?: 'admin' | 'manager';
}

export interface UserInstanceListParams {
  page?: number;
  page_size?: number;
  search?: string; // Search by instance name
}

export interface UserInstancesByInstanceParams {
  instance_id: string;
  page?: number;
  page_size?: number;
  search?: string; // Search within instance users
}
