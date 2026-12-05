import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly error = signal('');
  readonly showPassword = signal(false);

  readonly loginForm = this.fb.nonNullable.group({

    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],

    password: [
      '',
      Validators.required
    ]

  });

  // Afficher ou masquer le mot de passe

  togglePassword(): void {

    this.showPassword.update(value => !value);

  }

  // Connexion

  onSubmit(): void {

    if (this.loading()) {
      return;
    }

    this.error.set('');

    if (this.loginForm.invalid) {

      this.loginForm.markAllAsTouched();

      return;

    }

    this.loading.set(true);

    const { email, password } =
      this.loginForm.getRawValue();

    this.authService.login(email, password)
      .pipe(
        finalize(() => this.loading.set(false))
      )
      .subscribe({

        next: user => {

          if (user.role === 'ADMIN') {

            this.router.navigate(['/admin']);

          } else {

            this.router.navigate(['/products']);

          }

        },

        error: error => {

          if (error.status === 0) {

            this.error.set(
              'Le serveur est momentanément indisponible.'
            );

          } else if (error instanceof Error) {

            this.error.set(error.message);

          } else {

            this.error.set(
              'Impossible de vous connecter.'
            );

          }

        }

      });

  }

}