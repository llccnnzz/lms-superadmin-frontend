/**
 * Custom hooks for Course and Quiz data fetching
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as courseService from '@/api/course.service';
import type {
  CreateCourseRequest,
  UpdateCourseRequest,
  CreateQuizRequest,
  UpdateQuizRequest,
  PaginationParams,
} from '@/types';

// ============= COURSES =============

/**
 * Get all courses with pagination
 */
export function useCourses(params: PaginationParams) {
  return useQuery({
    queryKey: ['courses', params],
    queryFn: async () => {
      const response = await courseService.getCourses(params);
      return response.data;
    },
  });
}

/**
 * Create new course
 */
export function useCreateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateCourseRequest) => {
      const response = await courseService.createCourse(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast.success('Course created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create course');
    },
  });
}

/**
 * Update course
 */
export function useUpdateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateCourseRequest }) => {
      const response = await courseService.updateCourse(id, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast.success('Course updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update course');
    },
  });
}

/**
 * Delete course
 */
export function useDeleteCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await courseService.deleteCourse(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast.success('Course deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete course');
    },
  });
}

// ============= QUIZZES =============

/**
 * Get all quizzes with pagination
 */
export function useQuizzes(params: PaginationParams) {
  return useQuery({
    queryKey: ['quizzes', params],
    queryFn: async () => {
      const response = await courseService.getQuizzes(params);
      return response.data;
    },
  });
}

/**
 * Create new quiz
 */
export function useCreateQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateQuizRequest) => {
      const response = await courseService.createQuiz(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      toast.success('Quiz created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create quiz');
    },
  });
}

/**
 * Update quiz
 */
export function useUpdateQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateQuizRequest }) => {
      const response = await courseService.updateQuiz(id, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      toast.success('Quiz updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update quiz');
    },
  });
}

/**
 * Delete quiz
 */
export function useDeleteQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await courseService.deleteQuiz(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      toast.success('Quiz deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete quiz');
    },
  });
}
