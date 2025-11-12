/**
 * Invite Types
 * Type definitions for invitation system
 */

export type InviteStatus = 'pending' | 'accepted' | 'expired';

export interface Invite {
  id: string;
  email: string;
  name: string;
  user_id?: string;
  token?: string;  // Optional - not returned in list API for security
  status: InviteStatus;
  expires_at: string;
  created_at: string;
  updated_at: string;
  created_by: string;
  creator?: {
    id: string;
    email: string;
    name: string;
    is_active?: boolean;
    created_at?: string;
    updated_at?: string;
  };
  user?: {
    id: string;
    email: string;
    name: string;
    is_active: boolean;
    created_at?: string;
    updated_at?: string;
  };
}

export interface CreateInviteRequest {
  email: string;
  name: string;
}

export interface AcceptInviteRequest {
  token: string;
  password: string;
}

export interface InvitesListParams {
  page?: number;
  page_size?: number;
  search?: string;
}
