import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';

import { AppComponent } from './app';
import { LoginComponent } from './components/login/login';
import { Register } from './components/register/register';
import { GestionStagesComponent } from './gestion-stages/gestion-stages/gestion-stages';
import { CandidaturesComponent } from './gestion-stages/candidatures/candidatures';
import { AuthInterceptor } from './interceptors/auth-interceptor';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    Register
    // ❌ CandidaturesComponent retiré d'ici car il est standalone
  ],
  imports: [
    BrowserModule,
    FormsModule,
    HttpClientModule,
    GestionStagesComponent,
    CandidaturesComponent, // ✅ standalone → va dans imports
    RouterModule.forRoot([
      { path: 'login', component: LoginComponent },
      { path: 'register', component: Register },
      { path: 'gestion-stages', component: GestionStagesComponent },
      { path: 'candidatures', component: CandidaturesComponent },
      { path: '', redirectTo: '/login', pathMatch: 'full' },
      { path: '**', redirectTo: '/login' }
    ])
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
