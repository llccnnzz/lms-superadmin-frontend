/**
 * Quiz Types - Match Backend Structure
 * These types match the new normalized backend implementation
 */

// ============= MAIN ENTITIES =============

/**
 * Quiz Template (List view)
 */
export interface Quiz {
  id: string;
  title: string;
  description?: string;
  time_limit?: number;          // in minutes
  max_attempts: number;
  passing_score: number;         // 0-100
  is_active: boolean;
  show_result: boolean;
  
  // Author info
  author_id: string;
  author_name: string;
  
  // Computed fields
  questions_count: number;
  total_points: number;
  stats_instance_count: number;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

/**
 * Quiz Detail (includes questions)
 */
export interface QuizDetail extends Quiz {
  questions: QuizQuestion[];
}

/**
 * Quiz Question
 */
export interface QuizQuestion {
  id: string;
  question_text?: string;
  question_type: 'multiple_choice' | 'multiple_select' | 'essay';
  points: number;
  order_index: number;
  is_active: boolean;
  options: QuizQuestionOption[];  // Empty array for essay
}

/**
 * Quiz Question Option
 */
export interface QuizQuestionOption {
  id: string;
  option_text?: string;
  is_correct: boolean;
  order_index: number;
}

// ============= CREATE REQUESTS =============

/**
 * Create Quiz Request
 */
export interface CreateQuizRequest {
  title: string;
  description?: string;
  time_limit?: number;
  max_attempts: number;
  passing_score: number;
  show_result: boolean;
  questions: CreateQuizQuestionRequest[];
}

/**
 * Create Question Request
 */
export interface CreateQuizQuestionRequest {
  question_text?: string;
  question_type: 'multiple_choice' | 'multiple_select' | 'essay';
  points: number;
  order_index: number;
  options?: CreateQuizQuestionOptionRequest[];  // Required for MC/MS
}

/**
 * Create Option Request
 */
export interface CreateQuizQuestionOptionRequest {
  option_text?: string;
  is_correct: boolean;
  order_index: number;
}

// ============= UPDATE REQUESTS =============

/**
 * Update Quiz Request (basic info only)
 */
export interface UpdateQuizRequest {
  title?: string;
  description?: string;
  time_limit?: number;
  max_attempts?: number;
  passing_score?: number;
  show_result?: boolean;
  is_active?: boolean;
}

/**
 * Add Question Request (to existing quiz)
 */
export interface AddQuestionRequest {
  question_text?: string;
  question_type: 'multiple_choice' | 'multiple_select' | 'essay';
  points: number;
  order_index: number;
  options?: CreateQuizQuestionOptionRequest[];
}

/**
 * Update Question Request
 */
export interface UpdateQuestionRequest {
  question_text?: string;
  question_type?: 'multiple_choice' | 'multiple_select' | 'essay';
  points?: number;
  order_index?: number;
  is_active?: boolean;
  options?: CreateQuizQuestionOptionRequest[];
}

// ============= ASSIGNMENT TYPES =============

/**
 * Course from Instance (for selection)
 */
export interface CourseFromInstance {
  id: string;
  title: string;               // e.g., "Math - X RPL 1 (Teacher Name)"
  subject: string;
  class_group: string;
  teacher: string;
  study_year: string;
  semester: number;
}

/**
 * Instance Courses Response
 */
export interface InstanceCoursesResponse {
  courses: CourseFromInstance[];
}

/**
 * Quiz Assignment Request
 */
export interface QuizAssignRequest {
  instance_id: string;
  mapping: {
    courses: QuizCourseAssignment[];
  };
}

/**
 * Course Assignment in Quiz
 */
export interface QuizCourseAssignment {
  course_id: string;
  start_date?: string;  // Optional: YYYY-MM-DD HH:mm:ss
  end_date?: string;    // Optional: YYYY-MM-DD HH:mm:ss
}

/**
 * Quiz Assignment (tracking)
 */
export interface QuizAssignment {
  id: string;
  quiz_id: string;
  instance_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  quizzes_created: number;
  quizzes_skipped: number;
  error_log?: string;
  assigned_at: string;
  completed_at?: string;
}
