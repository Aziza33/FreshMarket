import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const adminGuard: CanActivateFn = (route, state) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  // Vérifier la connexion

  if (!authService.isLoggedIn()) {

    return router.createUrlTree(['/login'], {
      queryParams: {
        returnUrl: state.url
      }
    });

  }

  // Vérifier le rôle ADMIN

  if (!authService.isAdmin()) {

    return router.createUrlTree(['/products']);

  }

  return true;

};