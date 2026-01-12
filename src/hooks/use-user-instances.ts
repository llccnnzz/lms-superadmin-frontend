/**
 * User Instance Hooks
 * React Query hooks for user instance management
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userInstanceService } from '@/api/user-instance.service';
import { toast } from 'sonner';
import type {
  LMSUser,
  AssignUserInstanceRequest,
  UpdateUserInstanceRequest,
  UserInstanceListParams,
  UserInstance,
  CreateRemoteAdminRequest,
} from '@/types/user-instance.types';
import type { PaginatedApiResponse } from '@/types';

/**
 * Get all user instances with pagination and search
 */
export function useUserInstances(params: UserInstanceListParams) {
  return useQuery<PaginatedApiResponse<UserInstance>>({
    queryKey: ['user-instances', params],
    queryFn: async () => {
      const response = await userInstanceService.getAll(params);
      return response;
    },
    staleTime: 30000, // 30 seconds
  });
}

/**
 * Get user instance by ID
 */
export function useUserInstance(id: string) {
  return useQuery<UserInstance>({
    queryKey: ['user-instances', id],
    queryFn: async () => {
      const response = await userInstanceService.getById(id);
      return response;
    },
    enabled: !!id,
  });
}

/**
 * Update user instance
 */
export function useUpdateUserInstance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateUserInstanceRequest }) => {
      const response = await userInstanceService.update(id, data);
      return response;
    },
    onSuccess: async () => {
      // Refetch user instances list
      await queryClient.invalidateQueries({ queryKey: ['user-instances'] });
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      toast.success('User instance updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update user instance');
    },
  });
}

// ===== HOOKS FOR SSH INJECTION PATTERN =====

/**
 * Fetch available users from LMS instance via SSH
 */
export function useFetchInstanceUsers(instanceId: string) {
  return useQuery<LMSUser[]>({
    queryKey: ['instance-users', instanceId],
    queryFn: async () => {
      const response = await userInstanceService.fetchInstanceUsers(instanceId);
      return response;
    },
    enabled: !!instanceId,
    staleTime: 60000, // 1 minute
  });
}

/**
 * Get admins for specific instance
 */
export function useInstanceAdmins(instanceId: string) {
  return useQuery<UserInstance[]>({
    queryKey: ['instance-admins', instanceId],
    queryFn: async () => {
      const response = await userInstanceService.getInstanceAdmins(instanceId);
      return response;
    },
    enabled: !!instanceId,
    staleTime: 30000, // 30 seconds
  });
}

/**
 * Assign admin to instance
 */
export function useAssignAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      instanceId, 
      data 
    }: { 
      instanceId: string; 
      data: AssignUserInstanceRequest 
    }) => {
      const response = await userInstanceService.assignAdmin(instanceId, data);
      return response;
    },
    onSuccess: async (_, variables) => {
      // Invalidate all related queries
      await queryClient.invalidateQueries({ 
        queryKey: ['instance-admins', variables.instanceId] 
      });
      await queryClient.invalidateQueries({ 
        queryKey: ['instance-users', variables.instanceId] 
      });
      await queryClient.invalidateQueries({ 
        queryKey: ['user-instances'] 
      });
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      toast.success('Admin assigned successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to assign admin');
    },
  });
}

/**
 * Remove admin from instance
 */
export function useRemoveAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      instanceId, 
      lmsUserId 
    }: { 
      instanceId: string; 
      lmsUserId: number 
    }) => {
      await userInstanceService.removeAdmin(instanceId, lmsUserId);
    },
    onSuccess: async (_, variables) => {
      // Invalidate all related queries
      await queryClient.invalidateQueries({ 
        queryKey: ['instance-admins', variables.instanceId] 
      });
      await queryClient.invalidateQueries({ 
        queryKey: ['instance-users', variables.instanceId] 
      });
      await queryClient.invalidateQueries({ 
        queryKey: ['user-instances'] 
      });
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      toast.success('Admin removed successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to remove admin');
    },
  });
}

/**
 * Create new admin in remote LMS instance
 */
export function useCreateRemoteAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      instanceId, 
      data 
    }: { 
      instanceId: string; 
      data: CreateRemoteAdminRequest 
    }) => {
      const response = await userInstanceService.createRemoteAdmin(instanceId, data);
      return response;
    },
    onSuccess: async (_, variables) => {
      // Invalidate all related queries
      await queryClient.invalidateQueries({ 
        queryKey: ['instance-admins', variables.instanceId] 
      });
      await queryClient.invalidateQueries({ 
        queryKey: ['instance-users', variables.instanceId] 
      });
      await queryClient.invalidateQueries({ 
        queryKey: ['user-instances'] 
      });
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      toast.success('Admin created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create admin');
    },
  });
}
