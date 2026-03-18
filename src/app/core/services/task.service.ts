import { Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Task, CreateTaskRequest, UpdateTaskRequest, TaskFilters, TaskStatus } from '../models/task.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private _tasks   = signal<Task[]>([]);
  private _loading = signal(false);
  private _filters = signal<TaskFilters>({ status: '', assignedTo: '', search: '' });

  readonly tasks   = this._tasks.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly filters = this._filters.asReadonly();

  readonly filteredTasks = computed(() => {
    const { status, assignedTo, search } = this._filters();
    return this._tasks().filter(task => {
      if (status     && task.status !== status) return false;
      if (assignedTo && task.assigned_to !== +assignedTo) return false;
      if (search) {
        const q = search.toLowerCase();
        const titleMatch = task.title.toLowerCase().includes(q);
        const descMatch  = task.description?.toLowerCase().includes(q) ?? false;
        if (!titleMatch && !descMatch) return false;
      }
      return true;
    });
  });

  readonly tasksByStatus = computed(() => {
    const tasks = this.filteredTasks();
    return {
      pending:     tasks.filter(t => t.status === 'pending'),
      in_progress: tasks.filter(t => t.status === 'in_progress'),
      completed:   tasks.filter(t => t.status === 'completed'),
    };
  });

  constructor(private http: HttpClient) {}

  loadTasks(projectId: number) {
    this._loading.set(true);
    return this.http.get<Task[]>(`${environment.apiUrl}/projects/${projectId}/tasks`).pipe(
      tap(tasks => {
        this._tasks.set(tasks);
        this._loading.set(false);
      })
    );
  }

  createTask(data: CreateTaskRequest) {
    return this.http.post<Task>(`${environment.apiUrl}/tasks`, data).pipe(
      tap(task => this._tasks.update(list => [...list, task]))
    );
  }

  updateTask(id: number, data: UpdateTaskRequest) {
    return this.http.put<Task>(`${environment.apiUrl}/tasks/${id}`, data).pipe(
      tap(updated => this._tasks.update(list => list.map(t => t.id === id ? updated : t)))
    );
  }

  updateTaskStatus(id: number, status: TaskStatus) {
    return this.updateTask(id, { status });
  }

  deleteTask(id: number) {
    return this.http.delete<void>(`${environment.apiUrl}/tasks/${id}`).pipe(
      tap(() => this._tasks.update(list => list.filter(t => t.id !== id)))
    );
  }

  setFilters(filters: Partial<TaskFilters>) {
    this._filters.update(f => ({ ...f, ...filters }));
  }

  clearFilters() {
    this._filters.set({ status: '', assignedTo: '', search: '' });
  }

  clearTasks() {
    this._tasks.set([]);
  }
}
