import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center gap-3" [class]="containerClass">
      <div class="relative" [class]="sizeClass">
        <div class="absolute inset-0 rounded-full border-2 border-slate-700"></div>
        <div class="absolute inset-0 rounded-full border-2 border-transparent border-t-primary-500 animate-spin"></div>
      </div>
      @if (message) {
        <p class="text-slate-400 text-sm">{{ message }}</p>
      }
    </div>
  `
})
export class LoadingSpinnerComponent {
  @Input() message?: string;
  @Input() fullPage = false;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';

  get containerClass(): string {
    return this.fullPage ? 'min-h-[400px]' : '';
  }

  get sizeClass(): string {
    const map = { sm: 'w-6 h-6', md: 'w-10 h-10', lg: 'w-16 h-16' };
    return map[this.size];
  }
}
