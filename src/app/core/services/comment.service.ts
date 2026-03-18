import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Comment, CreateCommentRequest } from '../models/comment.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CommentService {
  constructor(private http: HttpClient) {}

  getComments(taskId: number) {
    return this.http.get<Comment[]>(`${environment.apiUrl}/tasks/${taskId}/comments`);
  }

  createComment(data: CreateCommentRequest) {
    return this.http.post<Comment>(`${environment.apiUrl}/comments`, data);
  }

  deleteComment(id: number) {
    return this.http.delete<void>(`${environment.apiUrl}/comments/${id}`);
  }
}
