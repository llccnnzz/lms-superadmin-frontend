/**
 * Competence Types
 * Type definitions for Core Competence (KI) and Basic Competence (KD)
 */

// KI (Core Competence) - Fixed options, no CRUD
export interface CoreCompetenceOption {
  code: string; // "1", "2", "3", "4"
  key: string; // "spiritual", "sosial", "pengetahuan", "keterampilan"
  name: string; // "Spiritual", "Sosial", "Pengetahuan", "Keterampilan"
}

// KD (Basic Competence)
export interface BasicCompetence {
  id: string;
  core_competence_code: string; // KI code: "1", "2", "3", "4"
  core_competence_name: string; // Derived from code
  core_competence_key: string; // Derived from code
  name: string;
  code: number; // KD code number
  semester: number; // 1 or 2
  created_at?: string;
  updated_at?: string;
}

export interface BasicCompetenceCreateRequest {
  core_competence_code: string; // REQUIRED: "1", "2", "3", "4"
  name: string;
  code: number;
  semester: number; // 1 or 2
}

export interface BasicCompetenceUpdateRequest {
  core_competence_code?: string;
  name?: string;
  code?: number;
  semester?: number;
}

export interface BasicCompetencesResponse {
  data: BasicCompetence[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}
