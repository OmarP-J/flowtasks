import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div class="w-20 h-20 rounded-2xl bg-slate-700/40 flex items-center justify-center text-4xl">
        {{ icon }}
      </div>
      <div>
        <h3 class="text-lg font-semibold text-slate-300">{{ title }}</h3>
        @if (description) {
          <p class="text-slate-400 text-sm mt-1 max-w-xs">{{ description }}</p>
        }
      </div>
      <ng-content></ng-content>
    </div>
  `
})
export class EmptyStateComponent {
  @Input() icon = '📭';
  @Input() title = 'Sin resultados';
  @Input() description?: string;
}
