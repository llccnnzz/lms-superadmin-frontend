/**
 * Custom hooks for Quiz data fetching
 * Using TanStack React Query for server state management
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as quizService from '@/api/quiz.service';
import type {
  CreateQuizRequest,
  UpdateQuizRequest,
  AddQuestionRequest,
  UpdateQuestionRequest,
  QuizAssignRequest,
  PaginationParams,
} from '@/types';

// ============= QUIZ CRUD =============

/**
 * Get all quizzes with pagination and search
 */
export function useQuizzes(params: PaginationParams) {
  return useQuery({
    queryKey: ['quizzes', params],
    queryFn: async () => {
      const response = await quizService.getQuizzes(params);
      const quizzes = Array.isArray(response.data) ? response.data : response.data?.data || [];
      return quizzes;
    },
    staleTime: 60000, // Consider data fresh for 60s
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
}

/**
 * Get quiz by ID (with questions and options)
 */
export function useQuiz(id: string) {
  return useQuery({
    queryKey: ['quiz', id],
    queryFn: async () => {
      const response = await quizService.getQuiz(id);
      return response.data;
    },
    enabled: !!id,
  });
}

/**
 * Create new quiz
 */
export function useCreateQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateQuizRequest) => {
      const response = await quizService.createQuiz(data);
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['quizzes'] });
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
 * Update quiz (basic info only)
 */
export function useUpdateQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateQuizRequest }) => {
      const response = await quizService.updateQuiz(id, data);
      return response.data;
    },
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      await queryClient.invalidateQueries({ queryKey: ['quiz', variables.id] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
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
      await quizService.deleteQuiz(id);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      toast.success('Quiz deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete quiz');
    },
  });
}

// ============= QUESTION MANAGEMENT =============

/**
 * Add question to quiz
 */
export function useAddQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ quizId, data }: { quizId: string; data: AddQuestionRequest }) => {
      const response = await quizService.addQuestion(quizId, data);
      return response.data;
    },
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['quiz', variables.quizId] });
      await queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      toast.success('Question added successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to add question');
    },
  });
}

/**
 * Update question
 */
export function useUpdateQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      quizId,
      questionId,
      data,
    }: {
      quizId: string;
      questionId: string;
      data: UpdateQuestionRequest;
    }) => {
      const response = await quizService.updateQuestion(quizId, questionId, data);
      return response.data;
    },
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['quiz', variables.quizId] });
      toast.success('Question updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update question');
    },
  });
}

/**
 * Delete question
 */
export function useDeleteQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ quizId, questionId }: { quizId: string; questionId: string }) => {
      await quizService.deleteQuestion(quizId, questionId);
    },
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['quiz', variables.quizId] });
      await queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      toast.success('Question deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete question');
    },
  });
}

// ============= ASSIGNMENT =============

/**
 * Get courses from instance (for assignment wizard)
 */
export function useInstanceCourses(quizId: string, instanceId: string) {
  return useQuery({
    queryKey: ['instance-courses', quizId, instanceId],
    queryFn: async () => {
      const response = await quizService.getInstanceCourses(quizId, instanceId);
      return response.data;
    },
    enabled: !!quizId && !!instanceId,
  });
}

/**
 * Assign quiz to instance
 */
export function useAssignQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ quizId, data }: { quizId: string; data: QuizAssignRequest }) => {
      const response = await quizService.assignQuizToInstance(quizId, data);
      return response.data;
    },
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      await queryClient.invalidateQueries({ queryKey: ['quiz', variables.quizId] });
      toast.success('Quiz assignment started. Processing in background...');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to assign quiz');
    },
  });
}

/**
 * Get quiz assignment status (with auto-polling)
 */
export function useQuizAssignmentStatus(assignmentId: string) {
  return useQuery({
    queryKey: ['quiz-assignment', assignmentId],
    queryFn: async () => {
      const response = await quizService.getQuizAssignmentStatus(assignmentId);
      return response.data;
    },
    enabled: !!assignmentId,
    refetchInterval: (query) => {
      // Auto-poll every 2s while pending or processing
      if (query.state.data?.status === 'pending' || query.state.data?.status === 'processing') {
        return 2000;
      }
      // Stop polling when completed or failed
      return false;
    },
  });
}

/**
 * Get quiz instances
 */
export function useQuizInstances(quizId: string, params?: PaginationParams) {
  return useQuery({
    queryKey: ['quiz-instances', quizId, params],
    queryFn: async () => {
      const response = await quizService.getQuizInstances(quizId, params);
      return response.data;
    },
    enabled: !!quizId,
  });
}
