import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest, Role } from '../models/auth.model';
import { CONSTANTES } from '../constantes/consante';

const TOKEN_KEY = 'dtw_token';
const USER_KEY = 'dtw_user';

interface UtilisateurConnecte {
  nom: string;
  prenom: string;
  email: string;
  role: Role;
  numeroCompte: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly estNavigateur = isPlatformBrowser(this.platformId);

  private readonly apiUrl = `${CONSTANTES.BASE_URL}/auth`;

  readonly utilisateur = signal<UtilisateurConnecte | null>(this.lireUtilisateurStocke());

  readonly estConnecte = computed(() => this.utilisateur() !== null);
  readonly estAdmin = computed(() => this.utilisateur()?.role === 'ADMIN');

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
      tap((response) => this.enregistrerSession(response)),
    );
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, request).pipe(
      tap((response) => this.enregistrerSession(response)),
    );
  }

  logout(): void {
    if (this.estNavigateur) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
    this.utilisateur.set(null);
  }

  getToken(): string | null {
    return this.estNavigateur ? localStorage.getItem(TOKEN_KEY) : null;
  }

  private enregistrerSession(response: AuthResponse): void {
    const utilisateur: UtilisateurConnecte = {
      nom: response.nom,
      prenom: response.prenom,
      email: response.email,
      role: response.role,
      numeroCompte: response.numeroCompte,
    };

    if (this.estNavigateur) {
      localStorage.setItem(TOKEN_KEY, response.token);
      localStorage.setItem(USER_KEY, JSON.stringify(utilisateur));
    }

    this.utilisateur.set(utilisateur);
  }

  private lireUtilisateurStocke(): UtilisateurConnecte | null {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return null;
    }

    const brut = localStorage.getItem(USER_KEY);
    return brut ? (JSON.parse(brut) as UtilisateurConnecte) : null;
  }
}