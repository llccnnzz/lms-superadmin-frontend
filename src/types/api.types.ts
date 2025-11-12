/**
 * Common API response types
 */

export interface ApiResponse<T = unknown> {
  status: string;  // Backend uses "status": "success" | "error"
  message: string;
  data: T;
  success?: boolean;  // Optional for backward compatibility
}

export interface ApiError {
  success: false;
  message: string;
  error?: string;
  errors?: Record<string, string[]>;
}

export interface PaginationMeta {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface PaginatedApiResponse<T> {
  status: string;  // "success" | "error"
  message: string;
  data: T[];
  meta: PaginationMeta;
}

export interface PaginationParams {
  page?: number;
  page_size?: number;
  search?: string;
}
