import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';

export const PROJECT_ROUTES: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./project-list/project-list.component').then(m => m.ProjectListComponent)
  },
  {
    path: ':id',
    canActivate: [authGuard],
    loadComponent: () => import('../tasks/task-board/task-board.component').then(m => m.TaskBoardComponent)
  }
];
