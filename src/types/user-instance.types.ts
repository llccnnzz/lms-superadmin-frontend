/**
 * User Instance Types
 * Type definitions for user instances (school admins)
 */

// LMS User from SSH fetch
export interface LMSUser {
  id: number;
  name: string;
  email: string;
  username: string;
  userable_type: string | null;
  userable_id: number | null;
  is_active: boolean;
  roles: string[];
  is_admin: boolean;
}

// User Instance (Admin assigned to instance)
export interface UserInstance {
  id: string;
  instance_id: string;
  instance_name: string;
  lms_user_id: number;
  email: string;
  name: string;
  username: string;
  role: string;
  is_active: boolean;
  assigned_by: string;
  assigned_by_name: string;
  assigned_at: string;
  created_at: string;
  updated_at: string;
}

// Assign user as admin (SSH injection)
// Note: name and email are fetched from LMS by backend
export interface AssignUserInstanceRequest {
  lms_user_id: number;
}

// Update user instance (name, email, and is_active)
export interface UpdateUserInstanceRequest {
  name?: string;
  email?: string;
  is_active?: boolean;
}

// DEPRECATED: Old password-based creation
export interface CreateUserInstanceRequest {
  instance_id: string;
  email: string;
  name: string;
  password: string;
  role: 'admin' | 'manager';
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

// Create Remote Admin Request (via Artisan command)
export interface CreateRemoteAdminRequest {
  name: string;
  email: string;
  username: string;
  password: string;
}

// Create Remote Admin Response
export interface CreateRemoteAdminResponse {
  lms_user_id: number;
  superadmin_user_id: string;
  name: string;
  email: string;
  username: string;
  instance_id: string;
  instance_name: string;
  message: string;
}
