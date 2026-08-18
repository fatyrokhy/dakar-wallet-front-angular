import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CONSTANTES } from '../constantes/consante';
import { DepotRequest, TransactionResponse, VirementRequest } from '../models/transaction.model';

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${CONSTANTES.BASE_URL}/transactions`;

  effectuerVirement(request: VirementRequest): Observable<TransactionResponse> {
    return this.http.post<TransactionResponse>(`${this.apiUrl}/virement`, request);
  }

  effectuerDepot(request: DepotRequest): Observable<TransactionResponse> {
    return this.http.post<TransactionResponse>(`${this.apiUrl}/depot`, request);
  }

  getHistorique(): Observable<TransactionResponse[]> {
    return this.http.get<TransactionResponse[]>(`${this.apiUrl}/me`);
  }
}