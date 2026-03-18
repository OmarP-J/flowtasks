import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../../../core/services/project.service';
import { ToastService } from '../../../core/services/toast.service';
import { Project } from '../../../core/models/project.model';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ProjectFormComponent } from '../project-form/project-form.component';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ModalComponent, LoadingSpinnerComponent, EmptyStateComponent, ProjectFormComponent],
  template: `
    <div class="animate-fade-in">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Proyectos</h1>
          <p class="text-slate-400 mt-1">Gestiona todos tus proyectos</p>
        </div>
        <button (click)="showForm.set(true)" class="btn-primary" id="btn-new-project">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          Nuevo Proyecto
        </button>
      </div>

      <!-- List -->
      @if (projectService.loading()) {
        <app-loading-spinner [fullPage]="true" message="Cargando proyectos..."></app-loading-spinner>
      } @else if (projectService.projects().length === 0) {
        <app-empty-state icon="📁" title="Sin proyectos aún"
                         description="Crea tu primer proyecto para empezar a organizar a tu equipo">
          <button (click)="showForm.set(true)" class="btn-primary">Crear Proyecto</button>
        </app-empty-state>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          @for (project of projectService.projects(); track project.id) {
            <div class="card p-5 group hover:border-primary-500/30 transition-all duration-300">
              <!-- Header -->
              <div class="flex items-start justify-between mb-3">
                <a [routerLink]="['/projects', project.id]" class="flex-1 min-w-0">
                  <h3 class="font-semibold text-white hover:text-primary-300 transition-colors truncate text-lg">
                    {{ project.name }}
                  </h3>
                  @if (project.description) {
                    <p class="text-sm text-slate-400 mt-1 line-clamp-2">{{ project.description }}</p>
                  }
                </a>
                <!-- Actions -->
                <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                  <button (click)="editProject(project)"
                          class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60 transition-all"
                          title="Editar">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                    </svg>
                  </button>
                  <button (click)="confirmDelete(project)"
                          class="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-900/20 transition-all"
                          title="Eliminar">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                    </svg>
                  </button>
                </div>
              </div>

                <!-- Progress -->
                @if ((project.task_count || 0) > 0) {
                  <div class="mb-4">
                    <div class="flex justify-between text-xs text-slate-400 mb-1.5">
                      <span>{{ project.completed_task_count || 0 }}/{{ project.task_count }} tareas completadas</span>
                      <span class="font-semibold text-slate-300">{{ getProgress(project) }}%</span>
                    </div>
                    <div class="h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div class="h-full bg-gradient-to-r from-primary-500 to-violet-500 rounded-full transition-all duration-700"
                           [style.width]="getProgress(project) + '%'"></div>
                    </div>
                  </div>
                }

              <!-- Footer -->
              <div class="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-700/50">
                <span class="flex items-center gap-1.5">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2"/>
                  </svg>
                  {{ project.task_count || 0 }} tareas
                </span>
                @if (project.deadline) {
                  <span class="flex items-center gap-1">
                    📅 {{ project.deadline | date:'dd MMM yyyy':'es' }}
                  </span>
                }
              </div>
            </div>
          }
        </div>
      }

      <!-- Create/Edit Modal -->
      @if (showForm()) {
        <app-modal [title]="editingProject() ? 'Editar Proyecto' : 'Nuevo Proyecto'"
                   (close)="closeForm()">
          <app-project-form [project]="editingProject()"
                            (saved)="onSaved()"
                            (cancelled)="closeForm()">
          </app-project-form>
        </app-modal>
      }

      <!-- Delete Confirm Modal -->
      @if (projectToDelete()) {
        <app-modal title="Eliminar Proyecto" size="sm" (close)="projectToDelete.set(null)">
          <p class="text-slate-300 mb-6">
            ¿Estás seguro de que quieres eliminar
            <strong class="text-white">{{ projectToDelete()!.name }}</strong>?
            Esta acción no se puede deshacer.
          </p>
          <div class="flex gap-3 justify-end">
            <button (click)="projectToDelete.set(null)" class="btn-secondary">Cancelar</button>
            <button (click)="deleteProject()" class="btn-danger" [disabled]="deleting()">
              @if (deleting()) {
                <div class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              }
              Eliminar
            </button>
          </div>
        </app-modal>
      }
    </div>
  `
})
export class ProjectListComponent implements OnInit {
  projectService = inject(ProjectService);
  private toast  = inject(ToastService);

  Math           = Math;
  showForm       = signal(false);
  editingProject = signal<Project | null>(null);
  projectToDelete = signal<Project | null>(null);
  deleting       = signal(false);

  getProgress(project: Project): number {
    const total = project.task_count ?? 0;
    if (total === 0) return 0;
    return Math.round(((project.completed_task_count ?? 0) * 100) / total);
  }

  ngOnInit() {
    this.projectService.loadProjects().subscribe();
  }

  editProject(project: Project) {
    this.editingProject.set(project);
    this.showForm.set(true);
  }

  closeForm() {
    this.showForm.set(false);
    this.editingProject.set(null);
  }

  onSaved() {
    this.closeForm();
    this.toast.success(
      this.editingProject() ? 'Proyecto actualizado' : 'Proyecto creado',
      'Los cambios se han guardado correctamente'
    );
  }

  confirmDelete(project: Project) {
    this.projectToDelete.set(project);
  }

  deleteProject() {
    const p = this.projectToDelete();
    if (!p) return;
    this.deleting.set(true);
    this.projectService.deleteProject(p.id).subscribe({
      next: () => {
        this.toast.success('Proyecto eliminado');
        this.projectToDelete.set(null);
        this.deleting.set(false);
      },
      error: () => {
        this.toast.error('Error al eliminar el proyecto');
        this.deleting.set(false);
      }
    });
  }
}
