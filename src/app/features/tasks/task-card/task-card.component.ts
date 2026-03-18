import { Component, inject, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task, TaskStatus } from '../../../core/models/task.model';
import { TaskService } from '../../../core/services/task.service';
import { ToastService } from '../../../core/services/toast.service';
import { TaskStatusLabelPipe, InitialsPipe, RelativeTimePipe } from '../../../shared/pipes/task.pipes';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule, TaskStatusLabelPipe, InitialsPipe, RelativeTimePipe],
  template: `
    <div class="card group hover:border-primary-500/30 hover:shadow-lg hover:shadow-primary-900/10 transition-all duration-300 cursor-pointer select-none"
         (click)="cardClick.emit(task)"
         [attr.data-task-id]="task.id">

      <!-- Priority stripe -->
      <div class="h-1 rounded-t-xl w-full"
           [class]="getStripeColor()"></div>

      <div class="p-4">
        <!-- Title & Actions -->
        <div class="flex items-start gap-2 mb-2">
          <h4 class="flex-1 font-semibold text-white text-sm leading-snug group-hover:text-primary-300 transition-colors">
            {{ task.title }}
          </h4>
          <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" (click)="$event.stopPropagation()">
            <button (click)="editClick.emit(task)"
                    class="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
                    title="Editar">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
              </svg>
            </button>
            <button (click)="deleteTask()"
                    class="p-1 rounded text-slate-400 hover:text-red-400 hover:bg-red-900/20 transition-all"
                    title="Eliminar">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- Description -->
        @if (task.description) {
          <p class="text-xs text-slate-400 mb-3 line-clamp-2 leading-relaxed">{{ task.description }}</p>
        }

        <!-- Status change buttons -->
        <div class="flex gap-1.5 mb-3" (click)="$event.stopPropagation()">
          @if (task.status !== 'pending') {
            <button (click)="changeStatus('pending')"
                    class="text-[11px] px-2 py-1 rounded-md bg-amber-900/30 text-amber-400 hover:bg-amber-900/50 transition-colors font-medium border border-amber-800/30"
                    [disabled]="changingStatus()">
              ← Pendiente
            </button>
          }
          @if (task.status !== 'in_progress') {
            <button (click)="changeStatus('in_progress')"
                    class="text-[11px] px-2 py-1 rounded-md bg-blue-900/30 text-blue-400 hover:bg-blue-900/50 transition-colors font-medium border border-blue-800/30"
                    [disabled]="changingStatus()">
              {{ task.status === 'pending' ? 'Iniciar →' : '← En Progreso' }}
            </button>
          }
          @if (task.status !== 'completed') {
            <button (click)="changeStatus('completed')"
                    class="text-[11px] px-2 py-1 rounded-md bg-emerald-900/30 text-emerald-400 hover:bg-emerald-900/50 transition-colors font-medium border border-emerald-800/30"
                    [disabled]="changingStatus()">
              Completar ✓
            </button>
          }
        </div>

        <!-- Footer: assignee + comment count -->
        <div class="flex items-center justify-between">
          @if (task.assignee) {
            <div class="flex items-center gap-1.5">
              <div class="w-6 h-6 rounded-full bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center text-[10px] font-bold text-white">
                {{ task.assignee.name | initials }}
              </div>
              <span class="text-xs text-slate-400 max-w-[80px] truncate">{{ task.assignee.name }}</span>
            </div>
          } @else {
            <span class="text-xs text-slate-500 italic">Sin asignar</span>
          }

          @if (task.comment_count && task.comment_count > 0) {
            <span class="flex items-center gap-1 text-xs text-slate-400">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-3 3v-3z"/>
              </svg>
              {{ task.comment_count }}
            </span>
          }

          <span class="text-[10px] text-slate-500">{{ task.updated_at | relativeTime }}</span>
        </div>
      </div>
    </div>
  `
})
export class TaskCardComponent {
  @Input({ required: true }) task!: Task;
  @Output() cardClick = new EventEmitter<Task>();
  @Output() editClick = new EventEmitter<Task>();
  @Output() deleted   = new EventEmitter<number>();

  private taskService = inject(TaskService);
  private toast       = inject(ToastService);

  changingStatus = signal(false);

  getStripeColor(): string {
    const colors: Record<string, string> = {
      pending:     'bg-amber-500',
      in_progress: 'bg-blue-500',
      completed:   'bg-emerald-500',
    };
    return colors[this.task.status] ?? 'bg-slate-600';
  }

  changeStatus(status: TaskStatus) {
    if (this.changingStatus()) return;
    this.changingStatus.set(true);
    this.taskService.updateTaskStatus(this.task.id, status).subscribe({
      next: () => {
        this.changingStatus.set(false);
        this.toast.success('Estado actualizado');
      },
      error: () => {
        this.changingStatus.set(false);
        this.toast.error('Error al actualizar el estado');
      }
    });
  }

  deleteTask() {
    this.taskService.deleteTask(this.task.id).subscribe({
      next: () => {
        this.deleted.emit(this.task.id);
        this.toast.success('Tarea eliminada');
      },
      error: () => this.toast.error('Error al eliminar la tarea')
    });
  }
}
