import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
  standalone: false
})
export class LoginComponent {
  loginData = { email: '', password: '' };

  constructor(private router: Router, private authService: AuthService) {}

  onLogin() {
    this.authService.login(this.loginData).subscribe({
      next: (response: any) => {
        if (response.role === 'ROLE_RH' || response.role === 'RH') {
          localStorage.setItem('token', response.token);
          localStorage.setItem('role', response.role);
          localStorage.setItem('userNom', response.nomComplet);
          this.router.navigate(['/gestion-stages']);
        } else {
          alert('Accès refusé : Cette interface est réservée aux administrateurs RH.');
          localStorage.clear();
        }
      },
      error: (err: any) => {
        alert('Email ou mot de passe incorrect.');
      }
    });
  }

  goToRegister() {
    this.router.navigate(['/register']);
  }
}
