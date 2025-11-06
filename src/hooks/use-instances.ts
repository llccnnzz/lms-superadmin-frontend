/**
 * Custom hooks for Instance data fetching
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as instanceService from '@/api/instance.service';
import type { CreateInstanceRequest, UpdateInstanceRequest, PaginationParams } from '@/types';

/**
 * Get instance statistics
 */
export function useInstanceStats() {
  return useQuery({
    queryKey: ['instance-stats'],
    queryFn: async () => {
      const response = await instanceService.getInstanceStats();
      return response.data;
    },
  });
}

/**
 * Get all instances with pagination
 */
export function useInstances(params: PaginationParams) {
  return useQuery({
    queryKey: ['instances', params],
    queryFn: async () => {
      const response = await instanceService.getInstances(params);
      return response.data;
    },
  });
}

/**
 * Get single instance by ID
 */
export function useInstance(id: string) {
  return useQuery({
    queryKey: ['instances', id],
    queryFn: async () => {
      const response = await instanceService.getInstance(id);
      return response.data;
    },
    enabled: !!id,
  });
}

/**
 * Create new instance
 */
export function useCreateInstance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateInstanceRequest) => {
      const response = await instanceService.createInstance(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
      queryClient.invalidateQueries({ queryKey: ['instance-stats'] });
      toast.success('Instance created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create instance');
    },
  });
}

/**
 * Update instance
 */
export function useUpdateInstance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateInstanceRequest }) => {
      const response = await instanceService.updateInstance(id, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
      queryClient.invalidateQueries({ queryKey: ['instances', variables.id] });
      toast.success('Instance updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update instance');
    },
  });
}

/**
 * Delete instance
 */
export function useDeleteInstance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await instanceService.deleteInstance(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
      queryClient.invalidateQueries({ queryKey: ['instance-stats'] });
      toast.success('Instance deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete instance');
    },
  });
}

/**
 * Upload instance logo
 */
export function useUploadInstanceLogo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, file }: { id: string; file: File }) => {
      const response = await instanceService.uploadInstanceLogo(id, file);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['instances'] });
      queryClient.invalidateQueries({ queryKey: ['instances', variables.id] });
      toast.success('Logo uploaded successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to upload logo');
    },
  });
}
