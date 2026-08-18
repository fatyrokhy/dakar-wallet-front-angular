import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BeneficiaireResponse, CompteResponse } from '../models/compte.model';
import { CONSTANTES } from '../constantes/consante';

@Injectable({
  providedIn: 'root',
})
export class CompteService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${CONSTANTES.BASE_URL}/comptes`;

  getMonCompte(): Observable<CompteResponse> {
    return this.http.get<CompteResponse>(`${this.apiUrl}/me`);
  }

  rechercherBeneficiaire(numeroCompte: string): Observable<BeneficiaireResponse> {
    return this.http.get<BeneficiaireResponse>(`${this.apiUrl}/recherche`, {
      params: { numeroCompte },
    });
  }
}