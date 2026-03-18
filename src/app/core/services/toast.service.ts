import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();

  private show(type: Toast['type'], title: string, message?: string) {
    const id = crypto.randomUUID();
    const toast: Toast = { id, type, title, message };
    this._toasts.update(list => [...list, toast]);
    setTimeout(() => this.remove(id), 4000);
  }

  success(title: string, message?: string) { this.show('success', title, message); }
  error  (title: string, message?: string) { this.show('error',   title, message); }
  info   (title: string, message?: string) { this.show('info',    title, message); }
  warning(title: string, message?: string) { this.show('warning', title, message); }

  remove(id: string) {
    this._toasts.update(list => list.filter(t => t.id !== id));
  }
}
