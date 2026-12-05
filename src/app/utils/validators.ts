import {
  AbstractControl,
  ValidationErrors
} from '@angular/forms';

// Vérifier qu'un champ ne contient pas uniquement des espaces

export function notBlank(
  control: AbstractControl
): ValidationErrors | null {

  const value = control.value;

  if (typeof value !== 'string') {

    return null;

  }

  return value.trim().length > 0
    ? null
    : { blank: true };

}

// Vérifier la confirmation du mot de passe

export function passwordsMatch(
  control: AbstractControl
): ValidationErrors | null {

  const password = control.get('password')?.value;

  const confirmation =
    control.get('confirmPassword')?.value;

  return password === confirmation
    ? null
    : { passwordMismatch: true };

}

// Vérifier qu'une URL utilise HTTP ou HTTPS

export function validImageUrl(
  control: AbstractControl
): ValidationErrors | null {

  const value = control.value;

  if (!value) {

    return null;

  }

  try {

    const url = new URL(value);

    return (
      url.protocol === 'https:' ||
      url.protocol === 'http:'
    )
      ? null
      : { invalidImageUrl: true };

  } catch {

    return { invalidImageUrl: true };

  }

}