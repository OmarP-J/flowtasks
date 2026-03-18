export interface Comment {
  id: number;
  content: string;
  task_id: number;
  user_id: number;
  author?: {
    id: number;
    name: string;
    email: string;
    avatar?: string;
  };
  created_at?: string;
  updated_at?: string;
}

export interface CreateCommentRequest {
  content: string;
  task_id: number;
}
