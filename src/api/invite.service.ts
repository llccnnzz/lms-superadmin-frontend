/**
 * Invite Service
 * API calls for invitation management
 */

import { apiClient } from './client';
import { ENDPOINTS } from '@/config/api.config';
import type { 
  Invite, 
  CreateInviteRequest, 
  AcceptInviteRequest,
  InvitesListParams
} from '@/types/invite.types';
import type { ApiResponse, PaginatedApiResponse } from '@/types';

export const inviteService = {
  /**
   * Get all invites with pagination and search
   */
  getInvites: async (params: InvitesListParams) => {
    return apiClient.get<PaginatedApiResponse<Invite>>(ENDPOINTS.INVITES.LIST, { params });
  },

  /**
   * Get invite by ID
   */
  getInviteById: async (id: string) => {
    return apiClient.get<ApiResponse<Invite>>(ENDPOINTS.INVITES.BY_ID(id));
  },

  /**
   * Create new invite
   */
  createInvite: async (data: CreateInviteRequest) => {
    return apiClient.post<ApiResponse<Invite>>(ENDPOINTS.INVITES.CREATE, data);
  },

  /**
   * Accept invite (public endpoint)
   */
  acceptInvite: async (data: AcceptInviteRequest) => {
    return apiClient.post<ApiResponse<null>>(ENDPOINTS.INVITES.ACCEPT, data);
  },

  /**
   * Resend invite
   */
  resendInvite: async (id: string) => {
    return apiClient.post<ApiResponse<null>>(ENDPOINTS.INVITES.RESEND(id));
  },

  /**
   * Update invite
   */
  updateInvite: async (id: string, data: CreateInviteRequest) => {
    return apiClient.put<ApiResponse<Invite>>(ENDPOINTS.INVITES.BY_ID(id), data);
  },

  /**
   * Delete invite
   */
  deleteInvite: async (id: string) => {
    return apiClient.delete<ApiResponse<null>>(ENDPOINTS.INVITES.DELETE(id));
  },
};
