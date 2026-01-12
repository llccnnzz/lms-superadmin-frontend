export interface TeachingMaterialTemplate {
  id: string;
  course_id: string;
  type: TeachingMaterialType;
  name: string;
  core_competence_code: string; // REQUIRED: KI code ("1", "2", "3", "4")
  core_competence_name: string; // Derived from code
  basic_competence_id: string; // REQUIRED: KD UUID
  basic_competence_name?: string; // From relation
  attachment?: string;
  description?: string;
  is_share: boolean;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export type TeachingMaterialType = 
  | 'file' 
  | 'image' 
  | 'video'
  | 'audio' 
  | 'youtube' 
  | 'article' 
  | 'video_course';

export interface CreateTeachingMaterialTemplateRequest {
  type: TeachingMaterialType;
  name: string;
  core_competence_code: string; // REQUIRED: KI code ("1", "2", "3", "4")
  basic_competence_id: string; // REQUIRED: KD UUID
  attachment?: string;
  description?: string;
  is_share: boolean;
  order_index?: number; // Optional: auto-generated di backend jika tidak dikirim
}

export interface UpdateTeachingMaterialTemplateRequest {
  type?: TeachingMaterialType;
  name?: string;
  core_competence_code?: string; // KI code ("1", "2", "3", "4")
  basic_competence_id?: string; // KD UUID
  attachment?: string;
  description?: string;
  is_share?: boolean;
  order_index?: number; // Optional: bisa diubah manual jika perlu reorder
}

export interface CoreCompetence {
  id: string;
  name: string;
}

export interface BasicCompetence {
  id: string;
  name: string;
  core_competence_code: string; // Changed from ID to code
}

export interface TeachingMaterialMapping {
  template_id: string;
  core_competence_code: string; // Changed from ID to code
  basic_competence_id: string;
}
