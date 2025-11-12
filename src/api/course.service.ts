/**
 * Course & Quiz API Service
 * Handles all course and quiz-related API calls
 */

import { get, post, put, del } from './client';
import { ENDPOINTS } from '@/config/api.config';
import type {
  Course,
  CreateCourseRequest,
  UpdateCourseRequest,
  Quiz,
  CreateQuizRequest,
  UpdateQuizRequest,
  AssignToInstanceRequest,
  InstanceMetadata,
  CourseAssignRequest,
  CourseAssignment,
  PaginatedResponse,
  PaginationParams,
} from '@/types';

// ============= COURSES =============

/**
 * Get all courses with pagination and search
 */
export async function getCourses(params: PaginationParams) {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page.toString());
  if (params.page_size) queryParams.append('page_size', params.page_size.toString());
  if (params.search) queryParams.append('search', params.search);

  return get<PaginatedResponse<Course>>(`${ENDPOINTS.COURSES.BASE}?${queryParams.toString()}`);
}

/**
 * Get course by ID
 */
export async function getCourse(id: string) {
  return get<Course>(ENDPOINTS.COURSES.BY_ID(id));
}

/**
 * Create new course
 */
export async function createCourse(data: CreateCourseRequest) {
  return post<Course>(ENDPOINTS.COURSES.BASE, data);
}

/**
 * Update course
 */
export async function updateCourse(id: string, data: UpdateCourseRequest) {
  return put<Course>(ENDPOINTS.COURSES.BY_ID(id), data);
}

/**
 * Delete course
 */
export async function deleteCourse(id: string) {
  return del(ENDPOINTS.COURSES.BY_ID(id));
}

/**
 * Get instance metadata for course assignment
 */
export async function getInstanceMetadata(courseId: string, instanceId: string) {
  return get<InstanceMetadata>(ENDPOINTS.COURSES.METADATA(courseId, instanceId));
}

/**
 * Assign course to instance
 */
export async function assignCourseToInstance(id: string, data: CourseAssignRequest) {
  return post<CourseAssignment>(ENDPOINTS.COURSES.ASSIGN(id), data);
}

/**
 * Get assignment status
 */
export async function getAssignmentStatus(assignmentId: string) {
  return get<CourseAssignment>(ENDPOINTS.COURSE_ASSIGNMENTS.BY_ID(assignmentId));
}

/**
 * Unassign course from instance
 */
export async function unassignCourseFromInstance(courseId: string, instanceId: string) {
  return del(ENDPOINTS.COURSES.UNASSIGN(courseId, instanceId));
}

/**
 * Get instances that have this course assigned
 */
export async function getCourseInstances(id: string, params?: PaginationParams) {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.page_size) queryParams.append('page_size', params.page_size.toString());
  
  const query = queryParams.toString();
  return get<PaginatedResponse<any>>(`${ENDPOINTS.COURSES.INSTANCES(id)}${query ? '?' + query : ''}`);
}

// ============= QUIZZES =============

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
 * Get quiz by ID
 */
export async function getQuiz(id: string) {
  return get<Quiz>(ENDPOINTS.QUIZZES.BY_ID(id));
}

/**
 * Create new quiz
 */
export async function createQuiz(data: CreateQuizRequest) {
  return post<Quiz>(ENDPOINTS.QUIZZES.BASE, data);
}

/**
 * Update quiz
 */
export async function updateQuiz(id: string, data: UpdateQuizRequest) {
  return put<Quiz>(ENDPOINTS.QUIZZES.BY_ID(id), data);
}

/**
 * Delete quiz
 */
export async function deleteQuiz(id: string) {
  return del(ENDPOINTS.QUIZZES.BY_ID(id));
}

/**
 * Assign quiz to instance
 */
export async function assignQuizToInstance(id: string, data: AssignToInstanceRequest) {
  return post(ENDPOINTS.QUIZZES.ASSIGN(id), data);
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
export async function getQuizInstances(id: string, params?: PaginationParams) {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.page_size) queryParams.append('page_size', params.page_size.toString());
  
  const query = queryParams.toString();
  return get<PaginatedResponse<any>>(`${ENDPOINTS.QUIZZES.INSTANCES(id)}${query ? '?' + query : ''}`);
}
