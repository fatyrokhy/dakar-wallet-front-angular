export type TypeTransaction = 'VIREMENT' | 'DEPOT' | 'OCTROI_PRET' | 'REMBOURSEMENT';
export type SensTransaction = 'ENTRANT' | 'SORTANT';

export interface TransactionResponse {
  id: number;
  type: TypeTransaction;
  sens: SensTransaction;
  montant: number;
  motif: string | null;
  autrePartie: string;
  date: string;
}

export interface VirementRequest {
  numeroCompteDestinataire: string;
  montant: number;
  motif?: string;
}

export interface DepotRequest {
  montant: number;
}