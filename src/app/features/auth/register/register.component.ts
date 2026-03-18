import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password        = control.get('password');
  const passwordConfirm = control.get('password_confirmation');
  if (password && passwordConfirm && password.value !== passwordConfirm.value) {
    return { passwordMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <div class="w-full max-w-lg">
        <!-- Header -->
        <div class="text-center mb-8">
          <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center mx-auto mb-4 shadow-xl">
            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2"/>
            </svg>
          </div>
          <h1 class="text-3xl font-bold text-white">Crear cuenta</h1>
          <p class="text-slate-400 mt-2">Únete a FlowTasks y organiza tu equipo</p>
        </div>

        <div class="card p-8">
          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5">
            <!-- Name -->
            <div>
              <label class="label" for="reg-name">Nombre completo</label>
              <input id="reg-name" type="text" formControlName="name"
                     class="input-field" placeholder="Antonio García"
                     [class.border-red-500]="isInvalid('name')">
              @if (isInvalid('name')) {
                <p class="form-error">El nombre es requerido</p>
              }
            </div>

            <!-- Email -->
            <div>
              <label class="label" for="reg-email">Correo electrónico</label>
              <input id="reg-email" type="email" formControlName="email"
                     class="input-field" placeholder="tu@email.com"
                     [class.border-red-500]="isInvalid('email')">
              @if (isInvalid('email')) {
                <p class="form-error">Ingresa un correo válido</p>
              }
            </div>

            <!-- Password -->
            <div>
              <label class="label" for="reg-password">Contraseña</label>
              <input id="reg-password" type="password" formControlName="password"
                     class="input-field" placeholder="Mínimo 6 caracteres"
                     [class.border-red-500]="isInvalid('password')">
              @if (isInvalid('password')) {
                <p class="form-error">Mínimo 6 caracteres</p>
              }
            </div>

            <!-- Confirm password -->
            <div>
              <label class="label" for="reg-confirm">Confirmar contraseña</label>
              <input id="reg-confirm" type="password" formControlName="password_confirmation"
                     class="input-field" placeholder="Repite tu contraseña"
                     [class.border-red-500]="isInvalid('password_confirmation') || form.hasError('passwordMismatch')">
              @if (form.hasError('passwordMismatch') && form.get('password_confirmation')?.touched) {
                <p class="form-error">Las contraseñas no coinciden</p>
              }
            </div>

            <!-- Error -->
            @if (errorMessage()) {
              <div class="p-3 rounded-lg bg-red-900/30 border border-red-700/50 text-red-300 text-sm animate-fade-in">
                {{ errorMessage() }}
              </div>
            }

            <!-- Submit -->
            <button type="submit" id="btn-register"
                    class="btn-primary w-full justify-center py-3 text-base"
                    [disabled]="loading()">
              @if (loading()) {
                <div class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Creando cuenta...
              } @else {
                Crear cuenta
              }
            </button>
          </form>
        </div>

        <p class="text-center text-slate-400 mt-6 text-sm">
          ¿Ya tienes cuenta?
          <a routerLink="/auth/login" class="text-primary-400 hover:text-primary-300 font-semibold ml-1 transition-colors">
            Inicia sesión
          </a>
        </p>
      </div>
    </div>
  `
})
export class RegisterComponent {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);
  private toast  = inject(ToastService);

  loading      = signal(false);
  errorMessage = signal('');

  form = this.fb.group({
    name:                  ['', [Validators.required, Validators.minLength(2)]],
    email:                 ['', [Validators.required, Validators.email]],
    password:              ['', [Validators.required, Validators.minLength(6)]],
    password_confirmation: ['', Validators.required],
  }, { validators: passwordMatchValidator });

  isInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.invalid && ctrl.touched);
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.loading.set(true);
    this.errorMessage.set('');
    const { name, email, password, password_confirmation } = this.form.value;

    this.auth.register({
      name: name!, email: email!, password: password!, password_confirmation: password_confirmation!
    }).subscribe({
      next: () => {
        this.toast.success('¡Cuenta creada!', 'Bienvenido a FlowTasks');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.message ?? 'Error al crear la cuenta. Intenta de nuevo.');
        this.loading.set(false);
      }
    });
  }
}
