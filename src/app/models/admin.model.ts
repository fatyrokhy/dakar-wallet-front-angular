import { Role } from './auth.model';
import { ScoreSolvabilite } from './compte.model';

export type StatutCompte = 'ACTIF' | 'SUSPENDU';

export interface UtilisateurAdminResponse {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  numeroCompte: string;
  solde: number;
  role: Role;
  statut: StatutCompte;
  scoreSolvabilite: ScoreSolvabilite;
}

export interface DashboardResponse {
  nombreUtilisateursActifs: number;
  volumeFinancierTotal: number;
  nombrePretsEnRetard: number;
}