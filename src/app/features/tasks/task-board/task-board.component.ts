import { Component, inject, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../../core/services/task.service';
import { ProjectService } from '../../../core/services/project.service';
import { UserService } from '../../../core/services/user.service';
import { ToastService } from '../../../core/services/toast.service';
import { Task, TaskStatus } from '../../../core/models/task.model';
import { User } from '../../../core/models/user.model';
import { Project } from '../../../core/models/project.model';
import { TaskCardComponent } from '../task-card/task-card.component';
import { TaskFormComponent } from '../task-form/task-form.component';
import { CommentSectionComponent } from '../comment-section/comment-section.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { TaskStatusLabelPipe } from '../../../shared/pipes/task.pipes';

interface KanbanColumn {
  status: TaskStatus;
  label: string;
  icon: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

@Component({
  selector: 'app-task-board',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink,
    TaskCardComponent, TaskFormComponent, CommentSectionComponent,
    ModalComponent, LoadingSpinnerComponent, TaskStatusLabelPipe
  ],
  template: `
    <div class="animate-fade-in">
      <!-- Breadcrumb + Header -->
      <div class="mb-6">
        <nav class="flex items-center gap-2 text-sm text-slate-400 mb-3">
          <a routerLink="/projects" class="hover:text-white transition-colors">Proyectos</a>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
          <span class="text-white font-medium">{{ project()?.name ?? 'Cargando...' }}</span>
        </nav>

        <div class="page-header !mb-0">
          <div>
            <h1 class="page-title">Tablero de Tareas</h1>
            @if (project()?.description) {
              <p class="text-slate-400 mt-1 max-w-xl">{{ project()!.description }}</p>
            }
          </div>
          <button (click)="openCreateTask()" class="btn-primary" id="btn-add-task">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
            </svg>
            Nueva Tarea
          </button>
        </div>
      </div>

      <!-- Filters -->
      <div class="glass-panel p-4 mb-6">
        <div class="flex flex-wrap gap-3 items-center">
          <!-- Search -->
          <div class="relative flex-1 min-w-[200px]">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/>
            </svg>
            <input type="text" [(ngModel)]="searchText"
                   (ngModelChange)="applyFilters()"
                   class="input-field pl-10 text-sm"
                   placeholder="Buscar tareas...">
          </div>

          <!-- Status filter -->
          <select [(ngModel)]="filterStatus" (ngModelChange)="applyFilters()"
                  class="input-field text-sm min-w-[150px] flex-none">
            <option value="">Todos los estados</option>
            <option value="pending">Pendiente</option>
            <option value="in_progress">En Progreso</option>
            <option value="completed">Completada</option>
          </select>

          <!-- Assignee filter -->
          <select [(ngModel)]="filterUser" (ngModelChange)="applyFilters()"
                  class="input-field text-sm min-w-[160px] flex-none">
            <option value="">Todos los usuarios</option>
            @for (user of users(); track user.id) {
              <option [value]="user.id">{{ user.name }}</option>
            }
          </select>

          <!-- Clear filters -->
          @if (searchText || filterStatus || filterUser) {
            <button (click)="clearFilters()" class="btn-ghost text-sm">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
              Limpiar
            </button>
          }

          <!-- Total count -->
          <div class="ml-auto text-sm text-slate-400">
            {{ totalCount() }} tarea{{ totalCount() !== 1 ? 's' : '' }}
          </div>
        </div>
      </div>

      <!-- Loading -->
      @if (taskService.loading()) {
        <app-loading-spinner [fullPage]="true" message="Cargando tareas..."></app-loading-spinner>
      } @else {
        <!-- Kanban Board -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
          @for (col of columns; track col.status) {
            <div class="flex flex-col">
              <!-- Column Header -->
              <div class="flex items-center gap-2 mb-3 px-1">
                <span class="text-lg">{{ col.icon }}</span>
                <h3 class="font-semibold text-slate-200">{{ col.label }}</h3>
                <span class="ml-auto badge"
                      [class]="col.bgColor">
                  {{ getColTasks(col.status).length }}
                </span>
              </div>

              <!-- Column body -->
              <div class="kanban-column"
                   [class]="'border-t-2 ' + col.borderColor">
                @for (task of getColTasks(col.status); track task.id) {
                  <app-task-card [task]="task"
                                 (cardClick)="openTaskDetail($event)"
                                 (editClick)="openEditTask($event)">
                  </app-task-card>
                }

                @if (getColTasks(col.status).length === 0) {
                  <div class="flex flex-col items-center justify-center py-8 text-slate-600 text-center">
                    <span class="text-3xl mb-2">{{ col.emptyIcon }}</span>
                    <p class="text-sm">Sin tareas aquí</p>
                  </div>
                }

                <!-- Quick add button -->
                @if (col.status === 'pending') {
                  <button (click)="openCreateTask()"
                          class="w-full mt-2 py-2 rounded-lg border border-dashed border-slate-700 text-slate-500 hover:text-slate-300 hover:border-slate-500 transition-all text-sm flex items-center justify-center gap-2">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                    </svg>
                    Agregar tarea
                  </button>
                }
              </div>
            </div>
          }
        </div>
      }

      <!-- Create/Edit Task Modal -->
      @if (showTaskForm()) {
        <app-modal [title]="editingTask() ? 'Editar Tarea' : 'Nueva Tarea'" (close)="closeTaskForm()">
          <app-task-form [task]="editingTask()"
                         [projectId]="projectId"
                         (saved)="onTaskSaved()"
                         (cancelled)="closeTaskForm()">
          </app-task-form>
        </app-modal>
      }

      <!-- Task Detail Modal -->
      @if (selectedTask()) {
        <app-modal [title]="selectedTask()!.title" size="lg" (close)="selectedTask.set(null)">
          <div class="space-y-6">
            <!-- Task info -->
            <div class="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p class="text-slate-400 mb-1">Estado</p>
                <span class="badge"
                      [class.badge-pending]="selectedTask()!.status === 'pending'"
                      [class.badge-in-progress]="selectedTask()!.status === 'in_progress'"
                      [class.badge-completed]="selectedTask()!.status === 'completed'">
                  {{ selectedTask()!.status | taskStatusLabel }}
                </span>
              </div>
              <div>
                <p class="text-slate-400 mb-1">Asignado a</p>
                <p class="text-white font-medium">{{ selectedTask()!.assignee?.name ?? 'Sin asignar' }}</p>
              </div>
            </div>

            @if (selectedTask()!.description) {
              <div>
                <p class="text-slate-400 text-sm mb-2">Descripción</p>
                <p class="text-slate-200 bg-slate-700/30 rounded-xl p-4 text-sm leading-relaxed">
                  {{ selectedTask()!.description }}
                </p>
              </div>
            }

            <!-- Comments -->
            <div class="border-t border-slate-700/50 pt-4">
              <app-comment-section [taskId]="selectedTask()!.id"></app-comment-section>
            </div>
          </div>
        </app-modal>
      }
    </div>
  `
})
export class TaskBoardComponent implements OnInit, OnDestroy {
  taskService    = inject(TaskService);
  private projectService = inject(ProjectService);
  private userService    = inject(UserService);
  private toast          = inject(ToastService);
  private route          = inject(ActivatedRoute);

  projectId!: number;
  project    = signal<Project | null>(null);
  users      = signal<User[]>([]);

  showTaskForm = signal(false);
  editingTask  = signal<Task | null>(null);
  selectedTask = signal<Task | null>(null);

  // Filter state
  searchText   = '';
  filterStatus = '';
  filterUser   = '';

  totalCount = computed(() =>
    this.taskService.filteredTasks().length
  );

  columns: (KanbanColumn & { emptyIcon: string })[] = [
    { status: 'pending',     label: 'Pendiente',   icon: '🔴', emptyIcon: '🎯', color: 'text-amber-400',  bgColor: 'badge-pending',     borderColor: 'border-amber-500/40' },
    { status: 'in_progress', label: 'En Progreso', icon: '🔵', emptyIcon: '⚡', color: 'text-blue-400',   bgColor: 'badge-in-progress', borderColor: 'border-blue-500/40' },
    { status: 'completed',   label: 'Completada',  icon: '🟢', emptyIcon: '✨', color: 'text-emerald-400',bgColor: 'badge-completed',   borderColor: 'border-emerald-500/40' },
  ];

  ngOnInit() {
    this.projectId = +this.route.snapshot.paramMap.get('id')!;
    this.loadData();
  }

  ngOnDestroy() {
    this.taskService.clearTasks();
    this.taskService.clearFilters();
  }

  loadData() {
    this.projectService.getProject(this.projectId).subscribe(p => this.project.set(p));
    this.taskService.loadTasks(this.projectId).subscribe();
    this.userService.getUsers().subscribe(u => this.users.set(u));
  }

  getColTasks(status: TaskStatus) {
    return this.taskService.tasksByStatus()[status];
  }

  applyFilters() {
    this.taskService.setFilters({
      search:     this.searchText,
      status:     this.filterStatus as TaskStatus | '',
      assignedTo: this.filterUser ? +this.filterUser : '',
    });
  }

  clearFilters() {
    this.searchText   = '';
    this.filterStatus = '';
    this.filterUser   = '';
    this.taskService.clearFilters();
  }

  openCreateTask() {
    this.editingTask.set(null);
    this.showTaskForm.set(true);
  }

  openEditTask(task: Task) {
    this.editingTask.set(task);
    this.showTaskForm.set(true);
  }

  openTaskDetail(task: Task) {
    this.selectedTask.set(task);
  }

  closeTaskForm() {
    this.showTaskForm.set(false);
    this.editingTask.set(null);
  }

  onTaskSaved() {
    this.closeTaskForm();
    this.toast.success(this.editingTask() ? 'Tarea actualizada' : 'Tarea creada');
  }
}
