import { Component, inject, Input, Output, EventEmitter, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectService } from '../../../core/services/project.service';
import { Project } from '../../../core/models/project.model';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5">
      <div>
        <label class="label" for="proj-name">Nombre del proyecto *</label>
        <input id="proj-name" type="text" formControlName="name"
               class="input-field" placeholder="Mi Proyecto Increíble"
               [class.border-red-500]="isInvalid('name')">
        @if (isInvalid('name')) {
          <p class="form-error">El nombre es requerido</p>
        }
      </div>

      <div>
        <label class="label" for="proj-desc">Descripción</label>
        <textarea id="proj-desc" formControlName="description" rows="3"
                  class="input-field resize-none"
                  placeholder="Describe el objetivo del proyecto..."></textarea>
      </div>

      <div>
        <label class="label" for="proj-deadline">Fecha límite</label>
        <input id="proj-deadline" type="date" formControlName="deadline"
               class="input-field">
      </div>

      @if (error()) {
        <div class="p-3 rounded-lg bg-red-900/30 border border-red-700/50 text-red-300 text-sm">
          {{ error() }}
        </div>
      }

      <div class="flex gap-3 justify-end pt-2">
        <button type="button" (click)="cancelled.emit()" class="btn-secondary">Cancelar</button>
        <button type="submit" class="btn-primary" [disabled]="loading()">
          @if (loading()) {
            <div class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          }
          {{ project ? 'Guardar cambios' : 'Crear proyecto' }}
        </button>
      </div>
    </form>
  `
})
export class ProjectFormComponent implements OnInit {
  @Input() project?: Project | null;
  @Output() saved     = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  private fb             = inject(FormBuilder);
  private projectService = inject(ProjectService);

  loading = signal(false);
  error   = signal('');

  form = this.fb.group({
    name:        ['', Validators.required],
    description: [''],
    deadline:    [''],
  });

  ngOnInit() {
    if (this.project) {
      this.form.patchValue({
        name:        this.project.name,
        description: this.project.description,
        deadline:    this.project.deadline?.slice(0, 10) ?? '',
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

    const obs = this.project
      ? this.projectService.updateProject(this.project.id, val as any)
      : this.projectService.createProject(val as any);

    obs.subscribe({
      next: () => { this.loading.set(false); this.saved.emit(); },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Error al guardar el proyecto');
        this.loading.set(false);
      }
    });
  }
}
