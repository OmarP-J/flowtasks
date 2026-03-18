import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TaskService } from './task.service';
import { environment } from '../../../environments/environment';
import { Task } from '../models/task.model';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;

  const mockTasks: Task[] = [
    { id: 1, title: 'Task 1', status: 'pending',     project_id: 1 },
    { id: 2, title: 'Task 2', status: 'in_progress', project_id: 1 },
    { id: 3, title: 'Task 3', status: 'completed',   project_id: 1 },
    { id: 4, title: 'Search me', status: 'pending',  project_id: 1, description: 'findable description' },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TaskService]
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load tasks and group by status', () => {
    service.loadTasks(1).subscribe();
    const req = httpMock.expectOne(`${environment.apiUrl}/projects/1/tasks`);
    expect(req.request.method).toBe('GET');
    req.flush(mockTasks);

    expect(service.tasks().length).toBe(4);
    expect(service.tasksByStatus().pending.length).toBe(2);
    expect(service.tasksByStatus().in_progress.length).toBe(1);
    expect(service.tasksByStatus().completed.length).toBe(1);
  });

  it('should filter tasks by status', () => {
    service.loadTasks(1).subscribe();
    httpMock.expectOne(`${environment.apiUrl}/projects/1/tasks`).flush(mockTasks);

    service.setFilters({ status: 'pending' });
    expect(service.filteredTasks().length).toBe(2);
    expect(service.filteredTasks().every(t => t.status === 'pending')).toBeTrue();
  });

  it('should filter tasks by search text in title', () => {
    service.loadTasks(1).subscribe();
    httpMock.expectOne(`${environment.apiUrl}/projects/1/tasks`).flush(mockTasks);

    service.setFilters({ search: 'Search me' });
    expect(service.filteredTasks().length).toBe(1);
    expect(service.filteredTasks()[0].id).toBe(4);
  });

  it('should filter tasks by search text in description', () => {
    service.loadTasks(1).subscribe();
    httpMock.expectOne(`${environment.apiUrl}/projects/1/tasks`).flush(mockTasks);

    service.setFilters({ search: 'findable' });
    expect(service.filteredTasks().length).toBe(1);
  });

  it('should update task in list', () => {
    service.loadTasks(1).subscribe();
    httpMock.expectOne(`${environment.apiUrl}/projects/1/tasks`).flush(mockTasks);

    const updatedTask: Task = { ...mockTasks[0], title: 'Updated Task', status: 'completed' };
    service.updateTask(1, { title: 'Updated Task', status: 'completed' }).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/tasks/1`);
    expect(req.request.method).toBe('PUT');
    req.flush(updatedTask);

    const t = service.tasks().find(t => t.id === 1);
    expect(t?.title).toBe('Updated Task');
    expect(t?.status).toBe('completed');
  });

  it('should delete task from list', () => {
    service.loadTasks(1).subscribe();
    httpMock.expectOne(`${environment.apiUrl}/projects/1/tasks`).flush(mockTasks);

    service.deleteTask(1).subscribe();
    httpMock.expectOne(`${environment.apiUrl}/tasks/1`).flush(null);

    expect(service.tasks().find(t => t.id === 1)).toBeUndefined();
    expect(service.tasks().length).toBe(3);
  });

  it('should clear tasks and filters', () => {
    service.loadTasks(1).subscribe();
    httpMock.expectOne(`${environment.apiUrl}/projects/1/tasks`).flush(mockTasks);
    service.setFilters({ status: 'pending', search: 'hello' });

    service.clearTasks();
    service.clearFilters();

    expect(service.tasks().length).toBe(0);
    expect(service.filters().status).toBe('');
    expect(service.filters().search).toBe('');
  });
});
