import { NZ_I18N, pt_BR } from 'ng-zorro-antd/i18n';
import '@angular/common/locales/global/pt';
import { provideNzDateFnsAdapter } from 'ng-zorro-antd/core/time';
import { RecicladoModule } from '../../modules/reciclado.module';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecicladoComponent } from './reciclado.component';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('RecicladoComponent', () => {
  let component: RecicladoComponent;
  let fixture: ComponentFixture<RecicladoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [RouterTestingModule, NzModalModule, NoopAnimationsModule, RecicladoModule],
    providers: [{provide: NZ_I18N, useValue: pt_BR}, provideNzDateFnsAdapter(), provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()]
})
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RecicladoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
