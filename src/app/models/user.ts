export type Role = 'CLIENT' | 'ADMIN';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: Role;
}

export type SessionUser = Omit<User, 'password'>;