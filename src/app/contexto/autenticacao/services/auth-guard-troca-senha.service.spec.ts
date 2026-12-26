import { provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { TestBed } from '@angular/core/testing';

import { AuthGuardTrocaSenhaService } from './auth-guard-troca-senha.service';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('AuthGuardTrocaSenhaService', () => {
  let service: AuthGuardTrocaSenhaService;

  beforeEach(() => {
    TestBed.configureTestingModule({
    imports: [RouterTestingModule, NzModalModule, NoopAnimationsModule],
    providers: [AuthGuardTrocaSenhaService, provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()]
});
    service = TestBed.inject(AuthGuardTrocaSenhaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
