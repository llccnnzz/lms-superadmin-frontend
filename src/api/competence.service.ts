/**
 * Competence API Service
 * Handles Core Competence (KI) and Basic Competence (KD) related API calls
 */

import { apiClient } from './client';
import type {
  CoreCompetenceOption,
  BasicCompetencesResponse,
  BasicCompetence,
  BasicCompetenceCreateRequest,
  BasicCompetenceUpdateRequest,
} from '@/types/competence.types';

export const competenceService = {
  // ==================== CORE COMPETENCE (KI) ====================
  
  /**
   * Get fixed core competence options (read-only)
   * Returns 4 fixed KI options: Spiritual, Sosial, Pengetahuan, Keterampilan
   */
  getCoreCompetenceOptions: async () => {
    return apiClient.get<{ data: CoreCompetenceOption[] }>('/core-competences/options');
  },

  // ==================== BASIC COMPETENCE (KD) ====================

  /**
   * Get basic competences (KD) from superadmin database, optionally filtered by KI code
   */
  getBasicCompetences: async (
    coreCompetenceCode?: string,
    page = 1,
    pageSize = 100
  ) => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('page_size', pageSize.toString());
    if (coreCompetenceCode) params.append('core_competence_code', coreCompetenceCode);

    return apiClient.get<BasicCompetencesResponse>(
      `/basic-competences?${params.toString()}`
    );
  },

  /**
   * Get a single basic competence by ID
   */
  getBasicCompetenceById: async (id: string) => {
    return apiClient.get<{ data: BasicCompetence }>(`/basic-competences/${id}`);
  },

  /**
   * Create a new basic competence (KD)
   */
  createBasicCompetence: async (data: BasicCompetenceCreateRequest) => {
    return apiClient.post<{ data: BasicCompetence }>('/basic-competences', data);
  },

  /**
   * Update a basic competence
   */
  updateBasicCompetence: async (id: string, data: BasicCompetenceUpdateRequest) => {
    return apiClient.put<{ data: BasicCompetence }>(`/basic-competences/${id}`, data);
  },

  /**
   * Delete a basic competence
   */
  deleteBasicCompetence: async (id: string) => {
    return apiClient.delete(`/basic-competences/${id}`);
  },
};
