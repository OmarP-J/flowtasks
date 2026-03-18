import { Component, inject, Input, Output, EventEmitter, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskService } from '../../../core/services/task.service';
import { UserService } from '../../../core/services/user.service';
import { Task, TaskStatus } from '../../../core/models/task.model';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
      <!-- Title -->
      <div>
        <label class="label" for="task-title">Título *</label>
        <input id="task-title" type="text" formControlName="title"
               class="input-field" placeholder="Ej. Diseñar pantalla de login"
               [class.border-red-500]="isInvalid('title')">
        @if (isInvalid('title')) { <p class="form-error">El título es requerido</p> }
      </div>

      <!-- Description -->
      <div>
        <label class="label" for="task-desc">Descripción</label>
        <textarea id="task-desc" formControlName="description" rows="3"
                  class="input-field resize-none"
                  placeholder="Describe qué hay que hacer..."></textarea>
      </div>

      <!-- Status -->
      <div>
        <label class="label" for="task-status">Estado</label>
        <select id="task-status" formControlName="status" class="input-field">
          <option value="pending">Pendiente</option>
          <option value="in_progress">En Progreso</option>
          <option value="completed">Completada</option>
        </select>
      </div>

      <!-- Assignee -->
      <div>
        <label class="label" for="task-assignee">Asignar a</label>
        <select id="task-assignee" formControlName="assigned_to" class="input-field">
          <option value="">Sin asignar</option>
          @for (user of users(); track user.id) {
            <option [value]="user.id">{{ user.name }} ({{ user.email }})</option>
          }
        </select>
      </div>

      @if (error()) {
        <div class="p-3 rounded-lg bg-red-900/30 border border-red-700/50 text-red-300 text-sm">{{ error() }}</div>
      }

      <div class="flex gap-3 justify-end pt-2">
        <button type="button" (click)="cancelled.emit()" class="btn-secondary">Cancelar</button>
        <button type="submit" class="btn-primary" [disabled]="loading()">
          @if (loading()) {
            <div class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          }
          {{ task ? 'Guardar cambios' : 'Crear tarea' }}
        </button>
      </div>
    </form>
  `
})
export class TaskFormComponent implements OnInit {
  @Input() task?: Task | null;
  @Input({ required: true }) projectId!: number;
  @Output() saved     = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  private fb          = inject(FormBuilder);
  private taskService = inject(TaskService);
  private userService = inject(UserService);

  loading = signal(false);
  error   = signal('');
  users   = signal<User[]>([]);

  form = this.fb.group({
    title:       ['', Validators.required],
    description: [''],
    status:      ['pending' as TaskStatus],
    assigned_to: ['' as number | ''],
  });

  ngOnInit() {
    this.userService.getUsers().subscribe(users => this.users.set(users));
    if (this.task) {
      this.form.patchValue({
        title:       this.task.title,
        description: this.task.description,
        status:      this.task.status,
        assigned_to: this.task.assigned_to ?? '',
      });
    }
  }

  isInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.invalid && ctrl.touched);
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.error.set('');
    const val = this.form.value;

    const obs = this.task
      ? this.taskService.updateTask(this.task.id, {
          title:       val.title!,
          description: val.description ?? undefined,
          status:      val.status as TaskStatus,
          assigned_to: val.assigned_to ? +val.assigned_to : null,
        })
      : this.taskService.createTask({
          title:       val.title!,
          description: val.description ?? undefined,
          status:      (val.status as TaskStatus) || 'pending',
          project_id:  this.projectId,
          assigned_to: val.assigned_to ? +val.assigned_to : undefined,
        });

    obs.subscribe({
      next: () => { this.loading.set(false); this.saved.emit(); },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Error al guardar la tarea');
        this.loading.set(false);
      }
    });
  }
}
