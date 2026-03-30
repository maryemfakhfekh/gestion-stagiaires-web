import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-register',
  templateUrl: './register.html',
  styleUrls: ['../login/login.css'],
  standalone: false
})
export class Register {
  regData = {
    nomComplet: '',
    email: '',
    telephone: '',
    dateNaissance: '',
    password: '',
    role: 'ROLE_RH'
  };

  constructor(private router: Router, private authService: AuthService) {}

  onRegister() {
    const finalData = { ...this.regData, role: 'ROLE_RH' };

    this.authService.register(finalData).subscribe({
      next: (response: any) => {
        console.log('Inscription réussie');

        // Auto-login avec les credentials saisis
        this.authService.login({
          email:    this.regData.email,
          password: this.regData.password
        }).subscribe({
          next: (loginResponse: any) => {
            console.log('Auto-login OK, role =', loginResponse?.role);

            // ── Adapte ce chemin à ta vraie route dans app-routing.module.ts
            const role = loginResponse?.role
              ?? localStorage.getItem('role')
              ?? '';

            if (role === 'ROLE_RH' || role === 'RH') {
              this.router.navigate(['/gestion-stages']); // ← vérifie ce chemin
            } else {
              this.router.navigate(['/gestion-stages']); // ← vérifie ce chemin
            }
          },
          error: () => {
            this.router.navigate(['/gestion-stages']); // ← vérifie ce chemin
          }
        });
      },
      error: (err: any) => {
        console.error(err);
        alert("Erreur lors de l'inscription. Vérifiez vos informations.");
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
