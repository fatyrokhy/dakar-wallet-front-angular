export type ScoreSolvabilite = 'EXCELLENT' | 'BON' | 'A_RISQUE' | 'MAUVAIS_PAYEUR';

export interface CompteResponse {
  numeroCompte: string;
  nom: string;
  prenom: string;
  solde: number;
  scoreSolvabilite: ScoreSolvabilite;
}

export interface BeneficiaireResponse {
  numeroCompte: string;
  nomComplet: string;
}