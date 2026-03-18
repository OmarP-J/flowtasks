import { Pipe, PipeTransform } from '@angular/core';
import { TaskStatus } from '../../core/models/task.model';

@Pipe({ name: 'taskStatusLabel', standalone: true })
export class TaskStatusLabelPipe implements PipeTransform {
  transform(status: TaskStatus): string {
    const labels: Record<TaskStatus, string> = {
      pending:     'Pendiente',
      in_progress: 'En Progreso',
      completed:   'Completada',
    };
    return labels[status] ?? status;
  }
}

@Pipe({ name: 'initials', standalone: true })
export class InitialsPipe implements PipeTransform {
  transform(name: string | null | undefined): string {
    if (!name) return '?';
    return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
  }
}

@Pipe({ name: 'relativeTime', standalone: true })
export class RelativeTimePipe implements PipeTransform {
  transform(dateStr: string | undefined): string {
    if (!dateStr) return '';
    const date  = new Date(dateStr);
    const now   = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1)  return 'ahora';
    if (diffMins < 60) return `hace ${diffMins}m`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24)  return `hace ${diffHrs}h`;
    const diffDays = Math.floor(diffHrs / 24);
    if (diffDays < 7)  return `hace ${diffDays}d`;
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
  }
}
