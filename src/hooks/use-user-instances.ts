/**
 * User Instance Hooks
 * React Query hooks for user instance management
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userInstanceService } from '@/api/user-instance.service';
import { toast } from 'sonner';
import type {
  CreateUserInstanceRequest,
  UpdateUserInstanceRequest,
  UserInstanceListParams,
  UserInstance,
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
 * Get user instance by instance ID
 */
export function useUserInstanceByInstanceId(instanceId: string) {
  return useQuery<UserInstance>({
    queryKey: ['user-instances', 'by-instance', instanceId],
    queryFn: async () => {
      const response = await userInstanceService.getByInstanceId(instanceId);
      return response;
    },
    enabled: !!instanceId,
  });
}

/**
 * Create user instance
 */
export function useCreateUserInstance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateUserInstanceRequest) => {
      const response = await userInstanceService.create(data);
      return response;
    },
    onSuccess: async () => {
      // Refetch user instances list
      await queryClient.invalidateQueries({ queryKey: ['user-instances'] });
      toast.success('User instance created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create user instance');
    },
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
      toast.success('User instance updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update user instance');
    },
  });
}

/**
 * Delete user instance
 */
export function useDeleteUserInstance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await userInstanceService.delete(id);
    },
    onSuccess: async () => {
      // Refetch user instances list
      await queryClient.invalidateQueries({ queryKey: ['user-instances'] });
      toast.success('User instance deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete user instance');
    },
  });
}

/**
 * Toggle user instance status
 */
export function useToggleUserInstanceStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const response = await userInstanceService.toggleStatus(id, isActive);
      return response;
    },
    onSuccess: async () => {
      // Refetch user instances list
      await queryClient.invalidateQueries({ queryKey: ['user-instances'] });
      toast.success('User status updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update user status');
    },
  });
}
