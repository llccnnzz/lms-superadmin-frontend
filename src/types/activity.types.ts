/**
 * Activity Types
 * Type definitions for LMS instance activities and audit logs
 */

// Legacy: LMS Instance Activities (from activity_log table in LMS instances)
export interface InstanceActivity {
  id: string;
  instance_id: string;
  instance_name: string;
  log_name: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  actor_name: string;
  actor_type: string;
  description: string;
  properties?: string;
  timestamp: string;
}

export interface InstanceActivitiesResponse {
  activities: InstanceActivity[];
  total: number;
}

// New: Recent Activity from Audit Logs (superadmin actions)
export interface RecentActivity {
  id: string;
  action: string;
  entity_type: 'instance' | 'course' | 'quiz' | 'admin' | 'invite' | 'user';
  entity_name?: string;
  description: string;
  user_name: string;
  created_at: string;
}

export interface RecentActivitiesResponse {
  activities: RecentActivity[];
  total: number;
}
