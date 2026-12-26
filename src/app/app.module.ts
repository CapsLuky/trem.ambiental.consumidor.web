import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { registerLocaleData } from '@angular/common';
import pt from '@angular/common/locales/pt';
import { FormsModule } from '@angular/forms';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { NZ_I18N, pt_BR } from 'ng-zorro-antd/i18n';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AuthInterceptor } from './contexto/autenticacao/services/auth-interceptor';
import { provideNzDateFnsAdapter } from 'ng-zorro-antd/core/time';


registerLocaleData(pt);

@NgModule({ declarations: [
        AppComponent
    ],
    bootstrap: [AppComponent], imports: [BrowserModule,
        AppRoutingModule,
        FormsModule,
        BrowserAnimationsModule,
        AuthInterceptor], providers: [{ provide: NZ_I18N, useValue: pt_BR }, provideHttpClient(withXhr(), withInterceptorsFromDi()), provideNzDateFnsAdapter()] })
export class AppModule { }
