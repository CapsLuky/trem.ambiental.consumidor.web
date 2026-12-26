import { provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { TestBed } from '@angular/core/testing';

import { AuthGuardLoggedService } from './auth-guard-logged.service';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('AuthGuardLoggedService', () => {
  let service: AuthGuardLoggedService;

  beforeEach(() => {
    TestBed.configureTestingModule({
    imports: [RouterTestingModule, NzModalModule, NoopAnimationsModule],
    providers: [AuthGuardLoggedService, provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()]
});
    service = TestBed.inject(AuthGuardLoggedService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
