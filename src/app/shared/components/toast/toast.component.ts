import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast-enter pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-2xl backdrop-blur-sm"
             [class]="getClasses(toast)">
          <span class="text-lg mt-0.5 shrink-0">{{ getIcon(toast.type) }}</span>
          <div class="flex-1 min-w-0">
            <p class="font-semibold text-sm">{{ toast.title }}</p>
            @if (toast.message) {
              <p class="text-xs opacity-80 mt-0.5">{{ toast.message }}</p>
            }
          </div>
          <button (click)="toastService.remove(toast.id)"
                  class="text-current opacity-60 hover:opacity-100 transition-opacity shrink-0 text-lg leading-none">
            ×
          </button>
        </div>
      }
    </div>
  `
})
export class ToastComponent {
  toastService = inject(ToastService);

  getClasses(toast: Toast): string {
    const map: Record<Toast['type'], string> = {
      success: 'bg-emerald-900/90 border-emerald-700/50 text-emerald-100',
      error:   'bg-red-900/90 border-red-700/50 text-red-100',
      info:    'bg-blue-900/90 border-blue-700/50 text-blue-100',
      warning: 'bg-amber-900/90 border-amber-700/50 text-amber-100',
    };
    return map[toast.type];
  }

  getIcon(type: Toast['type']): string {
    const icons: Record<Toast['type'], string> = {
      success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️'
    };
    return icons[type];
  }
}
