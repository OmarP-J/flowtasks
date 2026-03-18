import { Component, ViewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { ToastComponent } from '../toast/toast.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, ToastComponent],
  template: `
    <div class="min-h-screen bg-slate-950">
      <!-- Sidebar -->
      <app-sidebar #sidebar></app-sidebar>

      <!-- Main content -->
      <div class="lg:pl-64 min-h-screen flex flex-col">
        <!-- Top bar (mobile) -->
        <header class="lg:hidden sticky top-0 z-30 flex items-center gap-4 px-4 py-3 bg-slate-900/95 backdrop-blur-sm border-b border-slate-700/50">
          <button (click)="sidebar.toggle()"
                  class="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60 transition-all">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
          <span class="font-bold text-white">FlowTasks</span>
        </header>

        <!-- Page content -->
        <main class="flex-1 p-6 route-fade">
          <router-outlet></router-outlet>
        </main>
      </div>

      <!-- Global toasts -->
      <app-toast></app-toast>
    </div>
  `
})
export class MainLayoutComponent {
  @ViewChild('sidebar') sidebar!: SidebarComponent;
}
