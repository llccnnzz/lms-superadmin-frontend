/**
 * Competence Hooks
 * React Query hooks for Core Competence (KI) and Basic Competence (KD)
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { competenceService } from '@/api/competence.service';
import type { BasicCompetenceCreateRequest, BasicCompetenceUpdateRequest } from '@/types/competence.types';

// ==================== CORE COMPETENCE (KI) ====================

/**
 * Fetch fixed Core Competence options (read-only)
 * Returns 4 fixed KI: Spiritual, Sosial, Pengetahuan, Keterampilan
 */
export function useCoreCompetenceOptions() {
  return useQuery({
    queryKey: ['core-competence-options'],
    queryFn: async () => {
      try {
        const response = await competenceService.getCoreCompetenceOptions();
        console.log('🔍 Core Competence Options Raw Response:', response);
        console.log('🔍 Response.data:', response.data);
        
        // Backend returns: { status, message, data: [...] }
        // Axios response.data gives us the backend response
        const options = response.data.data || response.data || [];
        console.log('✅ Core Competence Options:', options);
        return options;
      } catch (error) {
        console.error('❌ Error fetching core competence options:', error);
        toast.error('Failed to load KI options');
        return []; // Return empty array on error to prevent crash
      }
    },
    retry: 1, // Retry once
    staleTime: Infinity, // Cache forever since options are fixed
  });
}

// ==================== BASIC COMPETENCE (KD) ====================

/**
 * Fetch Basic Competences (KD) from superadmin database
 * With optional filter by core competence code
 */
export function useBasicCompetences(coreCompetenceCode?: string) {
  return useQuery({
    queryKey: ['basic-competences', coreCompetenceCode],
    queryFn: async () => {
      try {
        const response = await competenceService.getBasicCompetences(coreCompetenceCode);
        return response.data.data || []; // Return array with fallback
      } catch (error) {
        console.error('Error fetching basic competences:', error);
        return []; // Return empty array on error to prevent crash
      }
    },
    retry: false, // Don't retry on error to prevent loops
  });
}

/**
 * Create new Basic Competence (KD)
 */
export function useCreateBasicCompetence() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BasicCompetenceCreateRequest) => {
      const response = await competenceService.createBasicCompetence(data);
      return response;
    },
    onSuccess: () => {
      // Invalidate queries untuk refresh data
      queryClient.invalidateQueries({ queryKey: ['basic-competences'] });
      // Note: toast dipanggil dari component karena butuh ID untuk callback
    },
    onError: (error: any) => {
      console.error('Error creating basic competence:', error);
      toast.error(error?.message || 'Gagal membuat Kompetensi Dasar');
    },
  });
}

/**
 * Update Basic Competence (KD)
 */
export function useUpdateBasicCompetence() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: BasicCompetenceUpdateRequest }) => {
      const response = await competenceService.updateBasicCompetence(id, data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['basic-competences'] });
    },
  });
}

/**
 * Delete Basic Competence (KD)
 */
export function useDeleteBasicCompetence() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await competenceService.deleteBasicCompetence(id);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['basic-competences'] });
    },
  });
}
