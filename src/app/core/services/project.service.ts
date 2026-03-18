import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Project, CreateProjectRequest, UpdateProjectRequest } from '../models/project.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private _projects = signal<Project[]>([]);
  private _loading  = signal(false);

  readonly projects = this._projects.asReadonly();
  readonly loading  = this._loading.asReadonly();

  constructor(private http: HttpClient) {}

  loadProjects() {
    this._loading.set(true);
    return this.http.get<Project[]>(`${environment.apiUrl}/projects`).pipe(
      tap(projects => {
        this._projects.set(projects);
        this._loading.set(false);
      })
    );
  }

  getProject(id: number) {
    return this.http.get<Project>(`${environment.apiUrl}/projects/${id}`);
  }

  createProject(data: CreateProjectRequest) {
    return this.http.post<Project>(`${environment.apiUrl}/projects`, data).pipe(
      tap(project => this._projects.update(list => [project, ...list]))
    );
  }

  updateProject(id: number, data: UpdateProjectRequest) {
    return this.http.put<Project>(`${environment.apiUrl}/projects/${id}`, data).pipe(
      tap(updated => this._projects.update(list => list.map(p => p.id === id ? updated : p)))
    );
  }

  deleteProject(id: number) {
    return this.http.delete<void>(`${environment.apiUrl}/projects/${id}`).pipe(
      tap(() => this._projects.update(list => list.filter(p => p.id !== id)))
    );
  }
}
