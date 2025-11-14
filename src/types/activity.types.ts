/**
 * Activity Types
 * Type definitions for LMS instance activities
 */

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
