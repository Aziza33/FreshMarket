import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, tap } from 'rxjs';
import { User, SessionUser } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:3000/users';

  private readonly storageKey = 'freshmarket_user';

  // Utilisateur connecté

  private readonly currentUserSignal = signal<SessionUser | null>(
    this.loadSession()
  );

  readonly currentUser = this.currentUserSignal.asReadonly();

  // États de connexion et rôles

  readonly isLoggedIn = computed(
    () => this.currentUser() !== null
  );

  readonly isAdmin = computed(
    () => this.currentUser()?.role === 'ADMIN'
  );

  readonly isClient = computed(
    () => this.currentUser()?.role === 'CLIENT'
  );

  // CONNEXION

  login(email: string, password: string): Observable<SessionUser> {

    return this.http.get<User[]>(this.apiUrl, {
      params: {
        email: email.trim().toLowerCase()
      }
    }).pipe(

      map(users => {

        const user = users.find(
          user => user.password === password
        );

        if (!user) {
          throw new Error('Email ou mot de passe incorrect.');
        }

        return this.toSessionUser(user);

      }),

      tap(user => this.saveSession(user))

    );

  }

  // INSCRIPTION

  register(
    firstName: string,
    lastName: string,
    email: string,
    password: string
  ): Observable<SessionUser> {

    const normalizedEmail = email.trim().toLowerCase();

    return this.http.get<User[]>(this.apiUrl, {
      params: {
        email: normalizedEmail
      }
    }).pipe(

      switchMap(users => {

        if (users.length > 0) {
          throw new Error('Cette adresse email est déjà utilisée.');
        }

        const newUser: Omit<User, 'id'> = {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: normalizedEmail,
          password: password,
          role: 'CLIENT'
        };

        return this.http.post<User>(
          this.apiUrl,
          newUser
        );

      }),

      map(user => this.toSessionUser(user)),

      tap(user => this.saveSession(user))

    );

  }

  // DECONNEXION

  logout(): void {

    localStorage.removeItem(this.storageKey);

    this.currentUserSignal.set(null);

  }

  // ENREGISTREMENT DE LA SESSION

  private saveSession(user: SessionUser): void {

    localStorage.setItem(
      this.storageKey,
      JSON.stringify(user)
    );

    this.currentUserSignal.set(user);

  }

  // RECUPERATION DE LA SESSION

  private loadSession(): SessionUser | null {

    try {

      const savedUser = localStorage.getItem(
        this.storageKey
      );

      return savedUser
        ? JSON.parse(savedUser) as SessionUser
        : null;

    } catch {

      localStorage.removeItem(this.storageKey);

      return null;

    }

  }

  // EXCLUSION DU MOT DE PASSE DE LA SESSION

  private toSessionUser(user: User): SessionUser {

    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role
    };

  }

}