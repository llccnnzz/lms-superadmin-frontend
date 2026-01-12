import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { teachingMaterialTemplateService } from '@/api/teaching-material-template.service';
import type {
  TeachingMaterialTemplate,
  CreateTeachingMaterialTemplateRequest,
  UpdateTeachingMaterialTemplateRequest,
} from '@/types/teaching-material-template.types';
import { toast } from 'sonner';

/**
 * Hook to get all teaching material templates for a course
 */
export const useTeachingMaterialTemplates = (courseId: string) => {
  return useQuery({
    queryKey: ['teaching-material-templates', courseId],
    queryFn: async () => {
      const response = await teachingMaterialTemplateService.getByCourseId(courseId);
      return response.data;
    },
    enabled: !!courseId,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
};

/**
 * Hook to create a teaching material template
 */
export const useCreateTeachingMaterialTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      courseId,
      data,
    }: {
      courseId: string;
      data: CreateTeachingMaterialTemplateRequest;
    }) => {
      const response = await teachingMaterialTemplateService.create(courseId, data);
      return response.data;
    },
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['teaching-material-templates', variables.courseId] });
      await queryClient.refetchQueries({ queryKey: ['teaching-material-templates', variables.courseId] });
      toast.success('Template berhasil dibuat');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Gagal membuat template';
      toast.error(message);
    },
  });
};

/**
 * Hook to update a teaching material template
 */
export const useUpdateTeachingMaterialTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      courseId,
      id,
      data,
    }: {
      courseId: string;
      id: string;
      data: UpdateTeachingMaterialTemplateRequest;
    }) => {
      const response = await teachingMaterialTemplateService.update(courseId, id, data);
      return response.data;
    },
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['teaching-material-templates', variables.courseId] });
      await queryClient.refetchQueries({ queryKey: ['teaching-material-templates', variables.courseId] });
      toast.success('Template berhasil diupdate');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Gagal mengupdate template';
      toast.error(message);
    },
  });
};

/**
 * Hook to delete a teaching material template
 */
export const useDeleteTeachingMaterialTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ courseId, id }: { courseId: string; id: string }) => {
      await teachingMaterialTemplateService.delete(courseId, id);
    },
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['teaching-material-templates', variables.courseId] });
      await queryClient.refetchQueries({ queryKey: ['teaching-material-templates', variables.courseId] });
      toast.success('Template berhasil dihapus');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Gagal menghapus template';
      toast.error(message);
    },
  });
};
