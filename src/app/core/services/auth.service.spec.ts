import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start unauthenticated when no token in localStorage', () => {
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.token()).toBeNull();
    expect(service.currentUser()).toBeNull();
  });

  it('should set token and authenticate on login success', () => {
    const mockResponse = {
      access_token: 'test-jwt-token',
      user: { id: 1, name: 'Test User', email: 'test@test.com' }
    };

    service.login({ email: 'test@test.com', password: 'password' }).subscribe(res => {
      expect(res.access_token).toBe('test-jwt-token');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.token()).toBe('test-jwt-token');
    expect(service.currentUser()?.name).toBe('Test User');
    expect(localStorage.getItem('ft_token')).toBe('test-jwt-token');
  });

  it('should register and set token', () => {
    const mockResponse = {
      access_token: 'reg-jwt-token',
      user: { id: 2, name: 'New User', email: 'new@test.com' }
    };

    service.register({
      name: 'New User', email: 'new@test.com',
      password: 'password', password_confirmation: 'password'
    }).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/register`);
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.token()).toBe('reg-jwt-token');
  });

  it('should clear token and user on logout', () => {
    // Pre-load a token state
    localStorage.setItem('ft_token', 'some-token');
    localStorage.setItem('ft_user', JSON.stringify({ id: 1, name: 'A', email: 'a@a.com' }));

    // Reinitialize to pick up the token
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);

    expect(service.isAuthenticated()).toBeTrue();
    service.logout();
    expect(service.isAuthenticated()).toBeFalse();
    expect(localStorage.getItem('ft_token')).toBeNull();
  });
});
