/**
 * API Configuration
 */

export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  TIMEOUT: 30000, // 30 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
} as const;

export const ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    ME: '/users/me',
    CHANGE_PASSWORD: '/users/me/password',
  },
  // Instances
  INSTANCES: {
    BASE: '/instances',
    STATS: '/instances/stats',
    BY_ID: (id: string) => `/instances/${id}`,
    HEALTH: (id: string) => `/instances/${id}/health`,
    LOGS: (id: string) => `/instances/${id}/logs`,
    LOGO: (id: string) => `/instances/${id}/logo`,
  },
  // Courses
  COURSES: {
    BASE: '/courses',
    BY_ID: (id: string) => `/courses/${id}`,
    ASSIGN: (id: string) => `/courses/${id}/assign`,
    UNASSIGN: (id: string) => `/courses/${id}/unassign`,
    INSTANCES: (id: string) => `/courses/${id}/instances`,
  },
  // Quizzes
  QUIZZES: {
    BASE: '/quizzes',
    BY_ID: (id: string) => `/quizzes/${id}`,
    ASSIGN: (id: string) => `/quizzes/${id}/assign`,
    UNASSIGN: (id: string) => `/quizzes/${id}/unassign`,
    INSTANCES: (id: string) => `/quizzes/${id}/instances`,
  },
  // Notifications
  NOTIFICATIONS: {
    BASE: '/notifications',
    UNREAD_COUNT: '/notifications/unread-count',
    BY_ID: (id: string) => `/notifications/${id}`,
    MARK_READ: (id: string) => `/notifications/${id}/read`,
    MARK_ALL_READ: '/notifications/mark-all-read',
  },
  // Invites
  INVITES: {
    BASE: '/invites',
    ACCEPT: '/invites/accept',
  },
} as const;
