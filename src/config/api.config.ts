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
    LIST: '/instances',
    CREATE: '/instances',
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
    METADATA: (courseId: string, instanceId: string) => `/courses/${courseId}/instances/${instanceId}/metadata`,
    ASSIGN: (id: string) => `/courses/${id}/assign`,
    UNASSIGN: (courseId: string, instanceId: string) => `/courses/${courseId}/unassign/${instanceId}`,
    INSTANCES: (id: string) => `/courses/${id}/instances`,
  },
  // Course Assignments
  COURSE_ASSIGNMENTS: {
    BY_ID: (id: string) => `/course-assignments/${id}`,
  },
  // Quizzes
  QUIZZES: {
    BASE: '/quizzes',
    BY_ID: (id: string) => `/quizzes/${id}`,
    ASSIGN: (id: string) => `/quizzes/${id}/assign`,
    UNASSIGN: (quizId: string, instanceId: string) => `/quizzes/${quizId}/unassign/${instanceId}`,
    INSTANCES: (id: string) => `/quizzes/${id}/instances`,
  },
  // Notifications
  NOTIFICATIONS: {
    BASE: '/notifications',
    RECENT: '/notifications/recent',        // ✅ For navbar panel (15 items)
    UNREAD_COUNT: '/notifications/unread-count',
    BY_ID: (id: string) => `/notifications/${id}`,
    MARK_READ: (id: string) => `/notifications/${id}/read`,
    MARK_ALL_READ: '/notifications/read-all',
    DELETE_ALL: '/notifications/all',
  },
  // Invites
  INVITES: {
    LIST: '/invites',
    CREATE: '/invites',
    ACCEPT: '/invites/accept',
    BY_ID: (id: string) => `/invites/${id}`,
    RESEND: (id: string) => `/invites/${id}/resend`,
    DELETE: (id: string) => `/invites/${id}`,
  },
} as const;
