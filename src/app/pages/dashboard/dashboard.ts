import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CompteService } from '../../services/compte';
import { TransactionService } from '../../services/transaction';
import { AuthService } from '../../services/auth';
import { CompteResponse } from '../../models/compte.model';
import { TransactionResponse } from '../../models/transaction.model';
import { TransactionForm } from '../../components/transaction-form/transaction-form';
import { DatePipe, DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [TransactionForm, DatePipe, DecimalPipe, RouterLink],
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  private readonly compteService = inject(CompteService);
  private readonly transactionService = inject(TransactionService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly compte = signal<CompteResponse | null>(null);
  readonly transactions = signal<TransactionResponse[]>([]);
  readonly chargement = signal(true);
  readonly afficherFormulaireVirement = signal(false);

  readonly utilisateur = this.authService.utilisateur;

  constructor() {
    this.chargerDonnees();
  }

  chargerDonnees(): void {
    this.chargement.set(true);

    this.compteService.getMonCompte().subscribe({
      next: (compte) => this.compte.set(compte),
      error: () => this.compte.set(null),
    });

    this.transactionService.getHistorique().subscribe({
      next: (transactions) => {
        this.transactions.set(transactions);
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false),
    });
  }

  onVirementReussi(): void {
    this.afficherFormulaireVirement.set(false);
    this.chargerDonnees();
  }

  deconnexion(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  scoreClasses(score: string): string {
    switch (score) {
      case 'EXCELLENT': return 'bg-emerald-100 text-emerald-800';
      case 'BON': return 'bg-teal-100 text-teal-800';
      case 'A_RISQUE': return 'bg-amber-100 text-amber-800';
      case 'MAUVAIS_PAYEUR': return 'bg-rose-100 text-rose-800';
      default: return 'bg-slate-100 text-slate-700';
    }
  }
}