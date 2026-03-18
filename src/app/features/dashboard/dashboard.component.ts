import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../../core/services/project.service';
import { AuthService } from '../../core/services/auth.service';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { Project } from '../../core/models/project.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="animate-fade-in">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">
            Buenos días, <span class="gradient-text">{{ firstName() }}</span> 👋
          </h1>
          <p class="text-slate-400 mt-1">Aquí tienes un resumen de tus proyectos activos</p>
        </div>
        <a routerLink="/projects" class="btn-primary">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          Nuevo Proyecto
        </a>
      </div>

      <!-- Stats cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        @for (stat of stats(); track stat.label) {
          <div class="stat-card animate-fade-in">
            <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                 [class]="stat.bgColor">
              {{ stat.icon }}
            </div>
            <div>
              <p class="text-3xl font-bold text-white">{{ stat.value }}</p>
              <p class="text-sm text-slate-400 mt-0.5">{{ stat.label }}</p>
            </div>
          </div>
        }
      </div>

      <!-- Projects section -->
      <div class="mb-8">
        <div class="flex items-center justify-between mb-4">
          <h2 class="section-title mb-0">Proyectos Activos</h2>
          <a routerLink="/projects" class="btn-ghost text-sm">Ver todos →</a>
        </div>

        @if (projectService.loading()) {
          <app-loading-spinner [fullPage]="true" message="Cargando proyectos..."></app-loading-spinner>
        } @else if (projects().length === 0) {
          <app-empty-state icon="📁" title="Sin proyectos" description="Crea tu primer proyecto para comenzar a organizar tu equipo">
            <a routerLink="/projects" class="btn-primary">Crear Proyecto</a>
          </app-empty-state>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (project of projects().slice(0, 6); track project.id) {
              <a [routerLink]="['/projects', project.id]" class="card-hover p-5 block group">
                <!-- Header -->
                <div class="flex items-start justify-between mb-4">
                  <div class="flex-1 min-w-0">
                    <h3 class="font-semibold text-white group-hover:text-primary-300 transition-colors truncate">
                      {{ project.name }}
                    </h3>
                    @if (project.description) {
                      <p class="text-sm text-slate-400 mt-1 line-clamp-2">{{ project.description }}</p>
                    }
                  </div>
                  <div class="w-8 h-8 rounded-lg bg-primary-600/20 flex items-center justify-center ml-3 shrink-0">
                    <svg class="w-4 h-4 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/>
                    </svg>
                  </div>
                </div>

                <!-- Progress -->
                @if (project.task_count && project.task_count > 0) {
                  <div class="mb-3">
                    <div class="flex justify-between items-center mb-1.5">
                      <span class="text-xs text-slate-400">Progreso</span>
                      <span class="text-xs font-semibold text-slate-300">{{ getProgress(project) }}%</span>
                    </div>
                    <div class="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <div class="h-full bg-gradient-to-r from-primary-500 to-violet-500 rounded-full transition-all duration-500"
                           [style.width]="getProgress(project) + '%'"></div>
                    </div>
                  </div>
                }

                <!-- Meta -->
                <div class="flex items-center justify-between text-xs text-slate-400">
                  <span>{{ project.task_count || 0 }} tareas</span>
                  @if (project.deadline) {
                    <span class="flex items-center gap-1">
                      📅 {{ project.deadline | date:'dd MMM' }}
                    </span>
                  }
                </div>
              </a>
            }
          </div>
        }
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  projectService  = inject(ProjectService);
  private authSvc = inject(AuthService);

  projects = this.projectService.projects;

  firstName = computed(() => {
    const name = this.authSvc.currentUser()?.name ?? 'Usuario';
    return name.split(' ')[0];
  });

  stats = computed(() => {
    const ps         = this.projects() as Project[];
    const totalTasks = ps.reduce((acc: number, p: Project) => acc + (p.task_count ?? 0), 0);
    const doneTasks  = ps.reduce((acc: number, p: Project) => acc + (p.completed_task_count ?? 0), 0);
    return [
      { icon: '📁', label: 'Proyectos',      value: ps.length,               bgColor: 'bg-primary-900/40 text-primary-400' },
      { icon: '📋', label: 'Tareas totales', value: totalTasks,              bgColor: 'bg-blue-900/40 text-blue-400' },
      { icon: '✅', label: 'Completadas',    value: doneTasks,               bgColor: 'bg-emerald-900/40 text-emerald-400' },
      { icon: '🔥', label: 'En progreso',    value: totalTasks - doneTasks,  bgColor: 'bg-amber-900/40 text-amber-400' },
    ];
  });

  getProgress(project: Project): number {
    const total = project.task_count ?? 0;
    if (total === 0) return 0;
    return Math.round(((project.completed_task_count ?? 0) * 100) / total);
  }

  ngOnInit() {
    this.projectService.loadProjects().subscribe();
  }
}
