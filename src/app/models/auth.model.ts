export interface RegisterRequest {
  nom: string;
  prenom: string;
  email: string;
  motDePasse: string;
}

export interface LoginRequest {
  email: string;
  motDePasse: string;
}

export type Role = 'CLIENT' | 'ADMIN';

export interface AuthResponse {
  token: string;
  nom: string;
  prenom: string;
  email: string;
  role: Role;
  numeroCompte: string;
}