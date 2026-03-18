import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { InitialsPipe } from '../../pipes/task.pipes';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLink, RouterLinkActive, InitialsPipe],
  template: `
    <aside [class.translate-x-0]="open()"
           [class.-translate-x-full]="!open()"
           class="fixed left-0 top-0 h-full w-64 bg-slate-900 border-r border-slate-700/50 flex flex-col z-40 transition-transform duration-300 lg:translate-x-0">

      <!-- Logo -->
      <div class="flex items-center gap-3 px-6 py-5 border-b border-slate-700/50">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center shadow-lg">
          <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
          </svg>
        </div>
        <div>
          <h1 class="font-bold text-white text-lg leading-none">FlowTasks</h1>
          <p class="text-xs text-slate-400">Team Task Manager</p>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 p-4 space-y-1 overflow-y-auto">
        <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-3">Principal</p>

        <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
          </svg>
          Dashboard
        </a>

        <a routerLink="/projects" routerLinkActive="active" class="nav-link">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/>
          </svg>
          Proyectos
        </a>
      </nav>

      <!-- User section -->
      @if (auth.currentUser(); as user) {
        <div class="p-4 border-t border-slate-700/50">
          <div class="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-700/40 transition-colors cursor-pointer group">
            <div class="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center text-sm font-bold text-white shrink-0">
              {{ user.name | initials }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-white truncate">{{ user.name }}</p>
              <p class="text-xs text-slate-400 truncate">{{ user.email }}</p>
            </div>
            <button (click)="auth.logout()"
                    title="Cerrar sesión"
                    class="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-900/20 transition-all duration-200">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
              </svg>
            </button>
          </div>
        </div>
      }
    </aside>

    <!-- Mobile overlay -->
    @if (open()) {
      <div class="fixed inset-0 bg-black/60 z-30 lg:hidden"
           (click)="close()"></div>
    }
  `
})
export class SidebarComponent {
  auth = inject(AuthService);
  private _open = signal(false);
  readonly open = this._open.asReadonly();

  toggle() { this._open.update(v => !v); }
  close()  { this._open.set(false); }
}
