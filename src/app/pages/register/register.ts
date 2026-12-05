import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth';

// Vérification de la confirmation du mot de passe

function passwordsMatch(
  control: AbstractControl
): ValidationErrors | null {

  const password = control.get('password')?.value;
  const confirmation = control.get('confirmPassword')?.value;

  return password === confirmation
    ? null
    : { passwordMismatch: true };

}

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly error = signal('');
  readonly showPassword = signal(false);

  readonly registerForm = this.fb.nonNullable.group({

    firstName: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.pattern(/\S/)
      ]
    ],

    lastName: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.pattern(/\S/)
      ]
    ],

    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],

    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8)
      ]
    ],

    confirmPassword: [
      '',
      Validators.required
    ]

  }, {
    validators: passwordsMatch
  });

  // Afficher ou masquer les mots de passe

  togglePassword(): void {

    this.showPassword.update(value => !value);

  }

  // Inscription

  onSubmit(): void {

    if (this.loading()) {
      return;
    }

    this.error.set('');

    if (this.registerForm.invalid) {

      this.registerForm.markAllAsTouched();

      return;

    }

    this.loading.set(true);

    const {
      firstName,
      lastName,
      email,
      password
    } = this.registerForm.getRawValue();

    this.authService.register(
      firstName,
      lastName,
      email,
      password
    )
    .pipe(
      finalize(() => this.loading.set(false))
    )
    .subscribe({

      next: () => {

        this.router.navigate(['/products']);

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
            'Impossible de créer votre compte.'
          );

        }

      }

    });

  }

}