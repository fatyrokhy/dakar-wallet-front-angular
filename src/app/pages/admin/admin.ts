import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { AdminService } from '../../services/admin';
import { AuthService } from '../../services/auth';
import { DashboardResponse, UtilisateurAdminResponse } from '../../models/admin.model';
import { PretResponse } from '../../models/pret.model';

type Onglet = 'DASHBOARD' | 'UTILISATEURS' | 'PRETS';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './admin.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Admin {
  private readonly adminService = inject(AdminService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly ongletActif = signal<Onglet>('DASHBOARD');

  readonly dashboard = signal<DashboardResponse | null>(null);
  readonly utilisateurs = signal<UtilisateurAdminResponse[]>([]);
  readonly pretsEnAttente = signal<PretResponse[]>([]);

  readonly chargement = signal(true);
  readonly erreur = signal<string | null>(null);
  readonly actionEnCours = signal<number | null>(null);

  constructor() {
    this.chargerTout();
  }

  chargerTout(): void {
    this.chargement.set(true);

    this.adminService.getDashboard().subscribe({
      next: (dashboard) => this.dashboard.set(dashboard),
      error: () => {},
    });

    this.adminService.getUtilisateurs().subscribe({
      next: (utilisateurs) => this.utilisateurs.set(utilisateurs),
      error: () => {},
    });

    this.adminService.getPretsEnAttente().subscribe({
      next: (prets) => {
        this.pretsEnAttente.set(prets);
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false),
    });
  }

  changerOnglet(onglet: Onglet): void {
    this.ongletActif.set(onglet);
  }

  suspendreOuReactiver(utilisateur: UtilisateurAdminResponse): void {
    this.actionEnCours.set(utilisateur.id);
    this.adminService.suspendreOuReactiver(utilisateur.id).subscribe({
      next: (maj) => {
        this.utilisateurs.update((liste) =>
          liste.map((u) => (u.id === maj.id ? maj : u)),
        );
        this.actionEnCours.set(null);
      },
      error: () => this.actionEnCours.set(null),
    });
  }

  validerPret(pretId: number): void {
    this.actionEnCours.set(pretId);
    this.adminService.validerPret(pretId).subscribe({
      next: () => {
        this.pretsEnAttente.update((liste) => liste.filter((p) => p.id !== pretId));
        this.actionEnCours.set(null);
        this.chargerTout();
      },
      error: (err) => {
        this.erreur.set(err.error?.message ?? 'Erreur lors de la validation.');
        this.actionEnCours.set(null);
      },
    });
  }

  rejeterPret(pretId: number): void {
    this.actionEnCours.set(pretId);
    this.adminService.rejeterPret(pretId).subscribe({
      next: () => {
        this.pretsEnAttente.update((liste) => liste.filter((p) => p.id !== pretId));
        this.actionEnCours.set(null);
      },
      error: () => this.actionEnCours.set(null),
    });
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

  deconnexion(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}