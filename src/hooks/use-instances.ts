/**
 * Instance Hooks
 * React Query hooks for instance management
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { instanceService } from '@/api/instance.service';
import { toast } from 'sonner';
import type {
  CreateInstanceRequest,
  UpdateInstanceRequest,
  InstancesListParams,
  Instance,
  InstanceStats,
} from '@/types/instance.types';
import type { PaginatedApiResponse } from '@/types';

/**
 * Get instance statistics
 */
export function useInstanceStats() {
  return useQuery<InstanceStats>({
    queryKey: ['instance-stats'],
    queryFn: async () => {
      const response = await instanceService.getStats();
      return response.data as unknown as InstanceStats;
    },
    staleTime: 30000, // 30 seconds
  });
}

/**
 * Get all instances with pagination and search
 */
export function useInstances(params: InstancesListParams) {
  return useQuery<PaginatedApiResponse<Instance>>({
    queryKey: ['instances', params],
    queryFn: async () => {
      const response = await instanceService.getInstances(params);
      return response as unknown as PaginatedApiResponse<Instance>;
    },
    staleTime: 60000, // 60 seconds
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
}

/**
 * Get single instance by ID
 */
export function useInstance(id: string) {
  return useQuery<Instance>({
    queryKey: ['instances', id],
    queryFn: async () => {
      const response = await instanceService.getInstanceById(id);
      return response.data as unknown as Instance;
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
      // Interceptor already unwrapped, response is ApiResponse<Instance>
      return response.data as unknown as Instance;
    },
    onSuccess: (instance) => {
      // Segera refresh list & stats sekali, supaya data baru langsung muncul
      // di tabel dengan status awal "installing" (perilaku seperti awal).
      void queryClient.refetchQueries({ queryKey: ['instances'] });
      void queryClient.refetchQueries({ queryKey: ['instance-stats'] });
      void queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      void queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });

      toast.success('Instance created. Installation has started in the background.');

      // Polling ringan di background untuk instance ini saja, TANPA
      // mem-block mutateAsync / modal. Ketika status bukan "installing",
      // kita refresh lagi dan tampilkan toast final.
      const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

      void (async () => {
        try {
          const maxAttempts = 60; // sampai ~5 menit dengan interval 5 detik
          for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
            const res = await instanceService.getInstanceById(instance.id);
            const latest = res.data as unknown as Instance;

            if (latest.status !== 'installing') {
              await queryClient.refetchQueries({ queryKey: ['instances'] });
              await queryClient.refetchQueries({ queryKey: ['instance-stats'] });
              await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
              await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });

              if (latest.status === 'online') {
                toast.success('Instance installation completed. The LMS is now online.');
              } else if (latest.status === 'failed') {
                toast.error('Instance installation failed. Please check instance logs.');
              }
              return;
            }

            await sleep(5000);
          }

          toast.error('Instance installation is taking longer than expected. Please check again later.');
        } catch (error: any) {
          toast.error(error?.message || 'Failed to check instance installation status.');
        }
      })();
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
    mutationFn: async ({ id, ...data }: { id: string } & UpdateInstanceRequest) => {
      const response = await instanceService.updateInstance(id, data);
      // Interceptor already unwrapped, response is ApiResponse<Instance>
      return response.data as unknown as Instance;
    },
    onSuccess: async () => {
      // Refetch instances list
      await queryClient.refetchQueries({ queryKey: ['instances'] });
      await queryClient.refetchQueries({ queryKey: ['instance-stats'] });
      // Refetch notifications
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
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
    onSuccess: async () => {
      // Refetch instances list
      await queryClient.refetchQueries({ queryKey: ['instances'] });
      await queryClient.refetchQueries({ queryKey: ['instance-stats'] });
      // Refetch notifications
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      toast.success('Instance deleted successfully. Uninstallation in progress...');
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
    mutationFn: async ({ id, formData, suppressToast }: { id: string; formData: FormData; suppressToast?: boolean }) => {
      const response = await instanceService.uploadLogo(id, formData);
      // Interceptor already unwrapped, response is ApiResponse<Instance>
      return { data: response.data as unknown as Instance, suppressToast };
    },
    onSuccess: async (result) => {
      // Refetch instances list
      await queryClient.refetchQueries({ queryKey: ['instances'] });
      await queryClient.refetchQueries({ queryKey: ['instance-stats'] });
      // Only show toast if not suppressed (e.g., when part of create flow)
      if (!result.suppressToast) {
        toast.success('Logo uploaded successfully');
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to upload logo');
    },
  });
}
