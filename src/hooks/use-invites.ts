/**
 * Invite Hooks
 * React Query hooks for invitation management
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inviteService } from '@/api/invite.service';
import { toast } from 'sonner';
import type { 
  InvitesListParams, 
  CreateInviteRequest, 
  AcceptInviteRequest,
  Invite
} from '@/types/invite.types';
import type { PaginatedApiResponse } from '@/types';

/**
 * Get invites with pagination and search
 */
export function useInvites(params: InvitesListParams) {
  return useQuery<PaginatedApiResponse<Invite>>({
    queryKey: ['invites', params],
    queryFn: async () => {
      const response = await inviteService.getInvites(params);
      // Interceptor unwraps AxiosResponse, so we get PaginatedApiResponse directly
      return response as unknown as PaginatedApiResponse<Invite>;
    },
    staleTime: 60000, // 60 seconds
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
}

/**
 * Get invite by ID
 */
export function useInviteById(id: string) {
  return useQuery({
    queryKey: ['invites', id],
    queryFn: async () => {
      const response = await inviteService.getInviteById(id);
      return response.data.data;
    },
    enabled: !!id,
    staleTime: 60000,
  });
}

/**
 * Create invite mutation
 */
export function useCreateInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateInviteRequest) => {
      const response = await inviteService.createInvite(data);
      return response.data;
    },
    onSuccess: async () => {
      // Refetch invites list
      await queryClient.refetchQueries({ queryKey: ['invites'] });
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      toast.success('Invitation sent successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to send invitation');
    },
  });
}

/**
 * Accept invite mutation (public)
 */
export function useAcceptInvite() {
  return useMutation({
    mutationFn: async (data: AcceptInviteRequest) => {
      const response = await inviteService.acceptInvite(data);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Account activated successfully! You can now login.');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to activate account');
    },
  });
}

/**
 * Resend invite mutation
 */
export function useResendInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await inviteService.resendInvite(id);
      return response.data;
    },
    onSuccess: async () => {
      // Refetch invites list
      await queryClient.refetchQueries({ queryKey: ['invites'] });
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      toast.success('Invitation resent successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to resend invitation');
    },
  });
}

/**
 * Update invite mutation
 */
export function useUpdateInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string } & CreateInviteRequest) => {
      const response = await inviteService.updateInvite(id, data);
      return response.data;
    },
    onSuccess: async () => {
      // Refetch invites list
      await queryClient.refetchQueries({ queryKey: ['invites'] });
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      toast.success('Invitation updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update invitation');
    },
  });
}

/**
 * Delete invite mutation
 */
export function useDeleteInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await inviteService.deleteInvite(id);
      return response.data;
    },
    onSuccess: async () => {
      // Refetch invites list
      await queryClient.refetchQueries({ queryKey: ['invites'] });
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      toast.success('Invitation deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete invitation');
    },
  });
}
