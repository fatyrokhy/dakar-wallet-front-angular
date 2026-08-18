import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CONSTANTES } from '../constantes/consante';
import { DemandePretRequest, EcheanceResponse, PretResponse, RemboursementRequest } from '../models/pret.model';

@Injectable({
  providedIn: 'root',
})
export class PretService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${CONSTANTES.BASE_URL}/prets`;

  demanderPret(request: DemandePretRequest): Observable<PretResponse> {
    return this.http.post<PretResponse>(this.apiUrl, request);
  }

  getMesPrets(): Observable<PretResponse[]> {
    return this.http.get<PretResponse[]>(`${this.apiUrl}/me`);
  }

  getEcheances(pretId: number): Observable<EcheanceResponse[]> {
    return this.http.get<EcheanceResponse[]>(`${this.apiUrl}/${pretId}/echeances`);
  }

  rembourser(pretId: number, request: RemboursementRequest): Observable<PretResponse> {
    return this.http.post<PretResponse>(`${this.apiUrl}/${pretId}/remboursement`, request);
  }
}