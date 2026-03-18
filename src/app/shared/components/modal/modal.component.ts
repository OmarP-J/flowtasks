import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
           (click)="closeOnBackdrop && close.emit()"></div>

      <!-- Modal panel -->
      <div class="relative card w-full shadow-2xl shadow-black/50 animate-fade-in"
           [class]="sizeClass">
        <!-- Header -->
        @if (title) {
          <div class="flex items-center justify-between p-6 border-b border-slate-700/50">
            <h2 class="text-xl font-bold text-white">{{ title }}</h2>
            <button (click)="close.emit()"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60 transition-all duration-200">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
        }

        <!-- Body -->
        <div class="p-6">
          <ng-content></ng-content>
        </div>
      </div>
    </div>
  `
})
export class ModalComponent {
  @Input() title?: string;
  @Input() size: 'sm' | 'md' | 'lg' | 'xl' = 'md';
  @Input() closeOnBackdrop = true;
  @Output() close = new EventEmitter<void>();

  get sizeClass(): string {
    const map = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
    return map[this.size];
  }
}
