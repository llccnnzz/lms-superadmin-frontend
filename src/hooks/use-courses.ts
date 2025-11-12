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
      const courses = Array.isArray(response.data) ? response.data : response.data?.data || [];
      return courses;
    },
    staleTime: 60000, // Consider data fresh for 60s
    refetchOnMount: true, // Refetch when component mounts
    refetchOnWindowFocus: true, // Refetch when window gains focus
    // No polling - refetch only on actions (create/update/delete) ✅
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
    onSuccess: async () => {
      // Force immediate refetch of all courses queries
      await queryClient.invalidateQueries({ queryKey: ['courses'] });
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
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
    onSuccess: async () => {
      // Force immediate refetch of all courses queries
      await queryClient.invalidateQueries({ queryKey: ['courses'] });
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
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
    onSuccess: async () => {
      // Force immediate refetch of all courses queries
      await queryClient.invalidateQueries({ queryKey: ['courses'] });
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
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
      const quizzes = Array.isArray(response.data) ? response.data : response.data?.data || [];
      return quizzes;
    },
    staleTime: 60000, // Consider data fresh for 60s
    refetchOnMount: true, // Refetch when component mounts
    refetchOnWindowFocus: true, // Refetch when window gains focus
    // No polling - refetch only on actions (create/update/delete) ✅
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
    onSuccess: async () => {
      // Force immediate refetch of all quizzes queries
      await queryClient.refetchQueries({ queryKey: ['quizzes'] });
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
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
    onSuccess: async () => {
      // Force immediate refetch of all quizzes queries
      await queryClient.refetchQueries({ queryKey: ['quizzes'] });
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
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
    onSuccess: async () => {
      // Force immediate refetch of all quizzes queries
      await queryClient.refetchQueries({ queryKey: ['quizzes'] });
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      toast.success('Quiz deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete quiz');
    },
  });
}
