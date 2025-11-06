/**
 * Instance API Service
 * Handles all instance-related API calls
 */

import { get, post, put, del, uploadFile } from './client';
import { ENDPOINTS } from '@/config/api.config';
import type {
  Instance,
  CreateInstanceRequest,
  UpdateInstanceRequest,
  InstanceStats,
  InstanceLog,
  PaginatedResponse,
  PaginationParams,
} from '@/types';

/**
 * Get instance statistics
 */
export async function getInstanceStats() {
  return get<InstanceStats>(ENDPOINTS.INSTANCES.STATS);
}

/**
 * Get all instances with pagination and search
 */
export async function getInstances(params: PaginationParams) {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page.toString());
  if (params.page_size) queryParams.append('page_size', params.page_size.toString());
  if (params.search) queryParams.append('search', params.search);

  return get<PaginatedResponse<Instance>>(`${ENDPOINTS.INSTANCES.BASE}?${queryParams.toString()}`);
}

/**
 * Get instance by ID
 */
export async function getInstance(id: string) {
  return get<Instance>(ENDPOINTS.INSTANCES.BY_ID(id));
}

/**
 * Create new instance
 */
export async function createInstance(data: CreateInstanceRequest) {
  return post<Instance>(ENDPOINTS.INSTANCES.BASE, data);
}

/**
 * Update instance
 */
export async function updateInstance(id: string, data: UpdateInstanceRequest) {
  return put<Instance>(ENDPOINTS.INSTANCES.BY_ID(id), data);
}

/**
 * Delete instance
 */
export async function deleteInstance(id: string) {
  return del(ENDPOINTS.INSTANCES.BY_ID(id));
}

/**
 * Upload instance logo
 */
export async function uploadInstanceLogo(id: string, file: File) {
  return uploadFile<{ logo_url: string }>(ENDPOINTS.INSTANCES.LOGO(id), file, 'logo');
}

/**
 * Check instance health
 */
export async function checkInstanceHealth(id: string) {
  return get<{ status: string; uptime: number }>(ENDPOINTS.INSTANCES.HEALTH(id));
}

/**
 * Get instance logs
 */
export async function getInstanceLogs(id: string, params?: PaginationParams) {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.page_size) queryParams.append('page_size', params.page_size.toString());

  return get<PaginatedResponse<InstanceLog>>(`${ENDPOINTS.INSTANCES.LOGS(id)}?${queryParams.toString()}`);
}
