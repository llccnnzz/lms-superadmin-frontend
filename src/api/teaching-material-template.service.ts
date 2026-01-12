import { apiClient } from './client';
import type { ApiResponse } from '@/types/api.types';
import type {
  TeachingMaterialTemplate,
  CreateTeachingMaterialTemplateRequest,
  UpdateTeachingMaterialTemplateRequest,
} from '@/types/teaching-material-template.types';

export const teachingMaterialTemplateService = {
  /**
   * Create a new teaching material template
   */
  create: async (
    courseId: string,
    data: CreateTeachingMaterialTemplateRequest
  ): Promise<ApiResponse<TeachingMaterialTemplate>> => {
    const response = await apiClient.post(
      `/courses/${courseId}/teaching-materials`,
      data
    );
    return response as unknown as ApiResponse<TeachingMaterialTemplate>;
  },

  /**
   * Get all templates for a course
   */
  getByCourseId: async (courseId: string): Promise<ApiResponse<TeachingMaterialTemplate[]>> => {
    const response = await apiClient.get(
      `/courses/${courseId}/teaching-materials`
    );
    return response as unknown as ApiResponse<TeachingMaterialTemplate[]>;
  },

  /**
   * Get a single template by ID
   */
  getById: async (courseId: string, id: string): Promise<ApiResponse<TeachingMaterialTemplate>> => {
    const response = await apiClient.get(
      `/courses/${courseId}/teaching-materials/${id}`
    );
    return response as unknown as ApiResponse<TeachingMaterialTemplate>;
  },

  /**
   * Update a teaching material template
   */
  update: async (
    courseId: string,
    id: string,
    data: UpdateTeachingMaterialTemplateRequest
  ): Promise<ApiResponse<TeachingMaterialTemplate>> => {
    const response = await apiClient.put(
      `/courses/${courseId}/teaching-materials/${id}`,
      data
    );
    return response as unknown as ApiResponse<TeachingMaterialTemplate>;
  },

  /**
   * Delete a teaching material template
   */
  delete: async (courseId: string, id: string): Promise<ApiResponse<null>> => {
    const response = await apiClient.delete(
      `/courses/${courseId}/teaching-materials/${id}`
    );
    return response as unknown as ApiResponse<null>;
  },
};
