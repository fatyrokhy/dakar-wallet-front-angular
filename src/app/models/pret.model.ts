import { ScoreSolvabilite } from './compte.model';

export type StatutPret = 'EN_ATTENTE' | 'VALIDE' | 'REJETE' | 'SOLDE';
export type StatutEcheance = 'EN_ATTENTE' | 'PAYEE' | 'RETARD';
export type ModaliteRemboursement = 'MENSUEL' | 'TOTAL';

export interface PretResponse {
  id: number;
  clientNomComplet: string;
  clientNumeroCompte: string;
  clientScoreSolvabilite: ScoreSolvabilite;
  montant: number;
  motif: string;
  dureeMois: number;
  mensualite: number;
  montantRestant: number;
  statut: StatutPret;
  dateDemande: string;
}

export interface EcheanceResponse {
  id: number;
  numeroEcheance: number;
  montant: number;
  dateEcheance: string;
  statut: StatutEcheance;
}

export interface DemandePretRequest {
  montant: number;
  motif: string;
  dureeMois: number;
}

export interface RemboursementRequest {
  modalite: ModaliteRemboursement;
  echeanceId?: number;
}