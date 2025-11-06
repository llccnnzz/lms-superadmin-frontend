/**
 * Course and Quiz related types
 */

export interface Course {
  id: string;
  title: string;
  description?: string;
  author_id: string;
  author_name: string;
  stats_instance_count: number;
  created_at: string;
  updated_at: string;
}

export interface CreateCourseRequest {
  title: string;
  description?: string;
}

export interface UpdateCourseRequest {
  title?: string;
  description?: string;
}

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  questions: QuizQuestion[];
  author_id: string;
  author_name: string;
  stats_instance_count: number;
  created_at: string;
  updated_at: string;
}

export interface QuizQuestion {
  question: string;
  type: 'multiple_choice' | 'true_false' | 'short_answer';
  options?: string[];
  correct_answer: string;
  points: number;
  explanation?: string;
}

export interface CreateQuizRequest {
  title: string;
  description?: string;
  questions: QuizQuestion[];
}

export interface UpdateQuizRequest {
  title?: string;
  description?: string;
  questions?: QuizQuestion[];
}

export interface AssignToInstanceRequest {
  instance_id: string;
}
