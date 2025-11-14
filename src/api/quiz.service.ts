/**
 * Quiz API Service
 * Handles all quiz-related API calls (CRUD, Questions, Assignment)
 */

import { get, post, put, del } from './client';
import { ENDPOINTS } from '@/config/api.config';
import type {
  Quiz,
  QuizDetail,
  CreateQuizRequest,
  UpdateQuizRequest,
  AddQuestionRequest,
  UpdateQuestionRequest,
  QuizQuestionOption,
  QuizAssignRequest,
  QuizAssignment,
  InstanceCoursesResponse,
  PaginatedResponse,
  PaginationParams,
} from '@/types';

// ============= QUIZ CRUD =============

/**
 * Get all quizzes with pagination and search
 */
export async function getQuizzes(params: PaginationParams) {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page.toString());
  if (params.page_size) queryParams.append('page_size', params.page_size.toString());
  if (params.search) queryParams.append('search', params.search);

  return get<PaginatedResponse<Quiz>>(`${ENDPOINTS.QUIZZES.BASE}?${queryParams.toString()}`);
}

/**
 * Get quiz by ID (with questions and options)
 */
export async function getQuiz(id: string) {
  return get<QuizDetail>(ENDPOINTS.QUIZZES.BY_ID(id));
}

/**
 * Create new quiz with questions and options
 */
export async function createQuiz(data: CreateQuizRequest) {
  return post<Quiz>(ENDPOINTS.QUIZZES.BASE, data);
}

/**
 * Update quiz (basic info only, not questions)
 */
export async function updateQuiz(id: string, data: UpdateQuizRequest) {
  return put<Quiz>(ENDPOINTS.QUIZZES.BY_ID(id), data);
}

/**
 * Delete quiz (cascades to questions and options)
 */
export async function deleteQuiz(id: string) {
  return del(ENDPOINTS.QUIZZES.BY_ID(id));
}

// ============= QUESTION MANAGEMENT =============

/**
 * Add a question to existing quiz
 */
export async function addQuestion(quizId: string, data: AddQuestionRequest) {
  return post<QuizQuestionOption>(ENDPOINTS.QUIZZES.ADD_QUESTION(quizId), data);
}

/**
 * Update a question
 */
export async function updateQuestion(
  quizId: string,
  questionId: string,
  data: UpdateQuestionRequest
) {
  return put<QuizQuestionOption>(ENDPOINTS.QUIZZES.UPDATE_QUESTION(quizId, questionId), data);
}

/**
 * Delete a question (cascades to options)
 */
export async function deleteQuestion(quizId: string, questionId: string) {
  return del(ENDPOINTS.QUIZZES.DELETE_QUESTION(quizId, questionId));
}

// ============= ASSIGNMENT =============

/**
 * Get courses from instance (Step 1 of assignment wizard)
 */
export async function getInstanceCourses(quizId: string, instanceId: string) {
  return get<InstanceCoursesResponse>(ENDPOINTS.QUIZZES.INSTANCE_COURSES(quizId, instanceId));
}

/**
 * Assign quiz to instance with course mapping
 */
export async function assignQuizToInstance(quizId: string, data: QuizAssignRequest) {
  return post<QuizAssignment>(ENDPOINTS.QUIZZES.ASSIGN(quizId), data);
}

/**
 * Get quiz assignment status (for tracking background job)
 */
export async function getQuizAssignmentStatus(assignmentId: string) {
  return get<QuizAssignment>(ENDPOINTS.QUIZ_ASSIGNMENTS.BY_ID(assignmentId));
}

/**
 * Unassign quiz from instance
 */
export async function unassignQuizFromInstance(quizId: string, instanceId: string) {
  return del(ENDPOINTS.QUIZZES.UNASSIGN(quizId, instanceId));
}

/**
 * Get instances that have this quiz assigned
 */
export async function getQuizInstances(quizId: string, params?: PaginationParams) {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.page_size) queryParams.append('page_size', params.page_size.toString());

  const query = queryParams.toString();
  return get<PaginatedResponse<any>>(`${ENDPOINTS.QUIZZES.INSTANCES(quizId)}${query ? '?' + query : ''}`);
}
