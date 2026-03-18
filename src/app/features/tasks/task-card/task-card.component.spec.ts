import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { TaskCardComponent } from './task-card.component';
import { TaskService } from '../../../core/services/task.service';
import { ToastService } from '../../../core/services/toast.service';
import { Task } from '../../../core/models/task.model';
import { of, throwError } from 'rxjs';

describe('TaskCardComponent', () => {
  let component: TaskCardComponent;
  let fixture: ComponentFixture<TaskCardComponent>;
  let taskServiceSpy: jasmine.SpyObj<TaskService>;
  let toastServiceSpy: jasmine.SpyObj<ToastService>;

  const mockTask: Task = {
    id: 1,
    title: 'Test Task',
    description: 'Test description',
    status: 'pending',
    project_id: 1,
    assignee: { id: 2, name: 'John Doe', email: 'john@test.com' },
    comment_count: 3,
    updated_at: new Date().toISOString()
  };

  beforeEach(async () => {
    taskServiceSpy  = jasmine.createSpyObj('TaskService', ['updateTaskStatus', 'deleteTask']);
    toastServiceSpy = jasmine.createSpyObj('ToastService', ['success', 'error']);

    await TestBed.configureTestingModule({
      imports: [TaskCardComponent],
      providers: [
        { provide: TaskService,  useValue: taskServiceSpy  },
        { provide: ToastService, useValue: toastServiceSpy },
      ]
    }).compileComponents();

    fixture   = TestBed.createComponent(TaskCardComponent);
    component = fixture.componentInstance;
    component.task = mockTask;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display task title', () => {
    const titleEl = fixture.debugElement.query(By.css('h4'));
    expect(titleEl.nativeElement.textContent.trim()).toContain('Test Task');
  });

  it('should display assignee name', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('John Doe');
  });

  it('should display comment count', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('3');
  });

  it('should emit cardClick when card body clicked', () => {
    spyOn(component.cardClick, 'emit');
    const card = fixture.debugElement.query(By.css('[data-task-id]'));
    card.nativeElement.click();
    expect(component.cardClick.emit).toHaveBeenCalledWith(mockTask);
  });

  it('should call updateTaskStatus when status button clicked', () => {
    taskServiceSpy.updateTaskStatus.and.returnValue(of({ ...mockTask, status: 'in_progress' }));
    // Should show "Iniciar →" button for pending task
    const btns = fixture.debugElement.queryAll(By.css('button'));
    const initBtn = btns.find(b => b.nativeElement.textContent.trim().includes('Iniciar'));
    expect(initBtn).toBeTruthy();
    initBtn!.nativeElement.click();
    fixture.detectChanges();
    expect(taskServiceSpy.updateTaskStatus).toHaveBeenCalledWith(1, 'in_progress');
  });

  it('should get amber color stripe for pending task', () => {
    expect(component.getStripeColor()).toContain('amber');
  });

  it('should get blue color stripe for in_progress task', () => {
    component.task = { ...mockTask, status: 'in_progress' };
    expect(component.getStripeColor()).toContain('blue');
  });

  it('should get green color stripe for completed task', () => {
    component.task = { ...mockTask, status: 'completed' };
    expect(component.getStripeColor()).toContain('emerald');
  });
});
