export interface Project {
  id: number;
  name: string;
  description?: string;
  deadline?: string;
  owner_id: number;
  owner?: {
    id: number;
    name: string;
    email: string;
  };
  member_count?: number;
  task_count?: number;
  completed_task_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface CreateProjectRequest {
  name: string;
  description?: string;
  deadline?: string;
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  deadline?: string;
}
