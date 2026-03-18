export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  project_id: number;
  assigned_to?: number;
  assignee?: {
    id: number;
    name: string;
    email: string;
    avatar?: string;
  };
  comment_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  status?: TaskStatus;
  project_id: number;
  assigned_to?: number;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: TaskStatus;
  assigned_to?: number | null;
}

export interface TaskFilters {
  status?: TaskStatus | '';
  assignedTo?: number | '';
  search?: string;
}
