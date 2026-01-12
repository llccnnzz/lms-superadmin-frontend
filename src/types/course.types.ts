/**
 * Course Types
 * Type definitions for courses and related entities
 */

// Import CoreCompetenceOption & BasicCompetence from competence.types
import type { CoreCompetenceOption, BasicCompetence } from './competence.types';

export interface Course {
  id: string;
  title: string;
  subject: string;
  description?: string;
  number_of_meetings: number;
  status: 'open' | 'close';
  core_competence_knowledge_weight: number;
  core_competence_skill_weight: number;
  presence_weight: number;
  quiz_weight: number;
  semester_assessment_weight: number;
  author_id: string;
  author_name: string;
  is_active: boolean;
  stats_instance_count: number;
  created_at: string;
  updated_at: string;
}

export interface CreateCourseRequest {
  title: string;
  subject: string;
  description?: string;
  number_of_meetings: number;
  status: 'open' | 'close';
  core_competence_knowledge_weight: number;
  core_competence_skill_weight: number;
  presence_weight: number;
  quiz_weight: number;
  semester_assessment_weight: number;
}

export interface UpdateCourseRequest {
  title?: string;
  subject?: string;
  description?: string;
  number_of_meetings?: number;
  status?: 'open' | 'close';
  core_competence_knowledge_weight?: number;
  core_competence_skill_weight?: number;
  presence_weight?: number;
  quiz_weight?: number;
  semester_assessment_weight?: number;
  is_active?: boolean;
}

// Instance Metadata Types
export interface InstanceMetadata {
  class_groups: ClassGroup[];
  teachers: Teacher[];
  subjects: Subject[];
  study_years: StudyYear[];
  core_competence_options: CoreCompetenceOption[]; // Changed from core_competences
  basic_competences: BasicCompetence[];
}

// Re-export for convenience
export type { CoreCompetenceOption, BasicCompetence };

export interface ClassGroup {
  id: string;
  code: string;
  name: string;
  degree: string;
  major: string;
  major_short: string;
}

export interface Teacher {
  id: string;
  name: string;
  identity_number: string;
  subjects: string[];
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  grade: number;
}

export interface StudyYear {
  id: string;
  year: string;
  status: boolean;
}

// Course Assignment Types
export interface CourseAssignRequest {
  instance_id: string;
  mapping: {
    class_groups: ClassGroupMapping[];
    subject_id: string;
    study_year_id: string;
    semester: 1 | 2;
    teaching_materials?: TeachingMaterialMapping[];
  };
}

export interface ClassGroupMapping {
  class_group_id: string;
  teacher_id: string;
}

export interface TeachingMaterialMapping {
  template_id: string;
  core_competence_code: string; // Changed from ID to code
  basic_competence_id: string;
}

export interface CourseAssignment {
  id: string;
  course_id: string;
  instance_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  courses_created: number;
  courses_skipped: number;
  error_log?: string;
  assigned_at: string;
  completed_at?: string;
}

