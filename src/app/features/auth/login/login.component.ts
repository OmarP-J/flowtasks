import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-950 flex">
      <!-- Left decorative panel -->
      <div class="hidden lg:flex flex-1 flex-col items-center justify-center p-16
                  bg-gradient-to-br from-slate-900 via-primary-950 to-slate-950 relative overflow-hidden">
        <!-- Glow effects -->
        <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl"></div>
        <div class="absolute bottom-1/4 right-1/4 w-64 h-64 bg-violet-600/10 rounded-full blur-3xl"></div>

        <div class="relative z-10 text-center max-w-md">
          <div class="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-primary-900/50">
            <svg class="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
          </div>
          <h1 class="text-4xl font-bold text-white mb-4">FlowTasks</h1>
          <p class="text-slate-300 text-lg leading-relaxed">
            Gestiona proyectos y tareas en equipo con total eficiencia. Colabora, asigna y avanza.
          </p>
          <div class="flex flex-col gap-3 mt-10 text-left">
            @for (feat of features; track feat.icon) {
              <div class="flex items-center gap-3 bg-slate-800/30 rounded-xl px-4 py-3 border border-slate-700/30">
                <span class="text-2xl">{{ feat.icon }}</span>
                <p class="text-slate-300 text-sm">{{ feat.text }}</p>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Right login form -->
      <div class="flex-1 flex items-center justify-center p-8">
        <div class="w-full max-w-md">
          <!-- Mobile logo -->
          <div class="flex items-center gap-3 mb-10 lg:hidden">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2"/>
              </svg>
            </div>
            <span class="text-xl font-bold text-white">FlowTasks</span>
          </div>

          <h2 class="text-3xl font-bold text-white mb-2">Bienvenido de vuelta</h2>
          <p class="text-slate-400 mb-8">Inicia sesión en tu cuenta para continuar</p>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5">
            <!-- Email -->
            <div>
              <label class="label" for="login-email">Correo electrónico</label>
              <input id="login-email" type="email" formControlName="email"
                     class="input-field" placeholder="tu@email.com"
                     [class.border-red-500]="isInvalid('email')">
              @if (isInvalid('email')) {
                <p class="form-error">
                  <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"/>
                  </svg>
                  Ingresa un correo válido
                </p>
              }
            </div>

            <!-- Password -->
            <div>
              <label class="label" for="login-password">Contraseña</label>
              <div class="relative">
                <input [type]="showPassword() ? 'text' : 'password'"
                       id="login-password" formControlName="password"
                       class="input-field pr-12" placeholder="••••••••"
                       [class.border-red-500]="isInvalid('password')">
                <button type="button" (click)="togglePassword()"
                        class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors">
                  {{ showPassword() ? '🙈' : '👁️' }}
                </button>
              </div>
              @if (isInvalid('password')) {
                <p class="form-error">
                  <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"/>
                  </svg>
                  Mínimo 6 caracteres
                </p>
              }
            </div>

            <!-- Error message -->
            @if (errorMessage()) {
              <div class="flex items-center gap-2 p-3 rounded-lg bg-red-900/30 border border-red-700/50 text-red-300 text-sm animate-fade-in">
                <svg class="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"/>
                </svg>
                {{ errorMessage() }}
              </div>
            }

            <!-- Submit -->
            <button type="submit" id="btn-login"
                    class="btn-primary w-full justify-center py-3 text-base"
                    [disabled]="loading()">
              @if (loading()) {
                <div class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Iniciando sesión...
              } @else {
                Iniciar sesión
              }
            </button>
          </form>

          <p class="text-center text-slate-400 mt-6 text-sm">
            ¿No tienes cuenta?
            <a routerLink="/auth/register" class="text-primary-400 hover:text-primary-300 font-semibold ml-1 transition-colors">
              Regístrate gratis
            </a>
          </p>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private fb      = inject(FormBuilder);
  private auth    = inject(AuthService);
  private router  = inject(Router);
  private toast   = inject(ToastService);

  loading      = signal(false);
  showPassword = signal(false);

  togglePassword() { this.showPassword.update(v => !v); }
  errorMessage = signal('');

  features = [
    { icon: '📋', text: 'Gestión de proyectos y tareas en un solo lugar' },
    { icon: '🎯', text: 'Tablero Kanban con estados visuales (Pendiente → En Progreso → Completado)' },
    { icon: '👥', text: 'Asigna tareas a miembros del equipo fácilmente' },
  ];

  form = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  isInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.invalid && ctrl.touched);
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.loading.set(true);
    this.errorMessage.set('');
    const { email, password } = this.form.value;

    this.auth.login({ email: email!, password: password! }).subscribe({
      next: () => {
        this.toast.success('¡Bienvenido!', 'Sesión iniciada correctamente');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.message ?? 'Credenciales incorrectas. Intenta de nuevo.');
        this.loading.set(false);
      }
    });
  }
}
