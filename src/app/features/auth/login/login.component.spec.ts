import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { By } from '@angular/platform-browser';

import { LoginComponent } from './login.component';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { of, throwError, Subject } from 'rxjs';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let toastServiceSpy: jasmine.SpyObj<ToastService>;

  beforeEach(async () => {
    authServiceSpy  = jasmine.createSpyObj('AuthService', ['login']);
    toastServiceSpy = jasmine.createSpyObj('ToastService', ['success', 'error']);

    await TestBed.configureTestingModule({
      imports: [LoginComponent, ReactiveFormsModule, RouterTestingModule, HttpClientTestingModule],
      providers: [
        { provide: AuthService,  useValue: authServiceSpy  },
        { provide: ToastService, useValue: toastServiceSpy },
      ]
    }).compileComponents();

    fixture   = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have an invalid form when empty', () => {
    expect(component.form.invalid).toBeTrue();
  });

  it('should show validation errors when form is submitted empty', () => {
    const btn = fixture.debugElement.query(By.css('#btn-login'));
    btn.nativeElement.click();
    fixture.detectChanges();
    expect(component.form.get('email')?.touched).toBeTrue();
  });

  it('should be valid with correct email and password', () => {
    component.form.setValue({ email: 'test@test.com', password: 'password123' });
    expect(component.form.valid).toBeTrue();
  });

  it('should call auth.login on valid submit', () => {
    authServiceSpy.login.and.returnValue(of({ access_token: 'tok' }));
    component.form.setValue({ email: 'test@test.com', password: 'password123' });
    component.onSubmit();
    expect(authServiceSpy.login).toHaveBeenCalledWith({ email: 'test@test.com', password: 'password123' });
  });

  it('should display error message on login failure', () => {
    authServiceSpy.login.and.returnValue(throwError(() => ({
      error: { message: 'Credenciales incorrectas' }
    })));
    component.form.setValue({ email: 'bad@bad.com', password: 'wrongpass' });
    component.onSubmit();
    expect(component.errorMessage()).toBe('Credenciales incorrectas');
    expect(component.loading()).toBeFalse();
  });

  it('should show loading state while submitting', () => {
    // Don't complete the observable so loading stays true
    authServiceSpy.login.and.returnValue(new Subject<any>().asObservable());
    component.form.setValue({ email: 'test@test.com', password: 'password123' });
    component.onSubmit();
    expect(component.loading()).toBeTrue();
  });
});
