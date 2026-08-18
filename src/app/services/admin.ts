import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CONSTANTES } from '../constantes/consante';
import { DashboardResponse, UtilisateurAdminResponse } from '../models/admin.model';
import { PretResponse } from '../models/pret.model';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${CONSTANTES.BASE_URL}/admin`;

  getUtilisateurs(): Observable<UtilisateurAdminResponse[]> {
    return this.http.get<UtilisateurAdminResponse[]>(`${this.apiUrl}/utilisateurs`);
  }

  suspendreOuReactiver(id: number): Observable<UtilisateurAdminResponse> {
    return this.http.patch<UtilisateurAdminResponse>(`${this.apiUrl}/utilisateurs/${id}/suspendre`, {});
  }

  getPretsEnAttente(): Observable<PretResponse[]> {
    return this.http.get<PretResponse[]>(`${this.apiUrl}/prets/en-attente`);
  }

  validerPret(id: number): Observable<PretResponse> {
    return this.http.post<PretResponse>(`${this.apiUrl}/prets/${id}/valider`, {});
  }

  rejeterPret(id: number): Observable<PretResponse> {
    return this.http.post<PretResponse>(`${this.apiUrl}/prets/${id}/rejeter`, {});
  }

  getDashboard(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(`${this.apiUrl}/dashboard`);
  }
}