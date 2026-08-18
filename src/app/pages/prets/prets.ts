import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PretService } from '../../services/pret';
import { EcheanceResponse, PretResponse } from '../../models/pret.model';

@Component({
  selector: 'app-prets',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe, DecimalPipe, RouterLink],
  templateUrl: './prets.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Prets {
  private readonly fb = inject(FormBuilder);
  private readonly pretService = inject(PretService);

  readonly prets = signal<PretResponse[]>([]);
  readonly chargement = signal(true);
  readonly afficherFormulaireDemande = signal(false);
  readonly enCours = signal(false);
  readonly erreur = signal<string | null>(null);

  readonly pretSelectionneId = signal<number | null>(null);
  readonly echeances = signal<EcheanceResponse[]>([]);
  readonly chargementEcheances = signal(false);
  readonly erreurRemboursement = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    montant: [0, [Validators.required, Validators.min(1000)]],
    motif: ['', [Validators.required]],
    dureeMois: [3, [Validators.required, Validators.min(1)]],
  });

  constructor() {
    this.chargerPrets();
  }

  get mensualiteEstimee(): number {
    const { montant, dureeMois } = this.form.getRawValue();
    if (!montant || !dureeMois) return 0;
    return montant / dureeMois;
  }

  chargerPrets(): void {
    this.chargement.set(true);
    this.pretService.getMesPrets().subscribe({
      next: (prets) => {
        this.prets.set(prets);
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false),
    });
  }

  onSubmitDemande(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.enCours.set(true);
    this.erreur.set(null);

    this.pretService.demanderPret(this.form.getRawValue()).subscribe({
      next: () => {
        this.enCours.set(false);
        this.afficherFormulaireDemande.set(false);
        this.form.reset({ montant: 0, motif: '', dureeMois: 3 });
        this.chargerPrets();
      },
      error: (err) => {
        this.enCours.set(false);
        this.erreur.set(err.error?.message ?? 'La demande a échoué.');
      },
    });
  }

  voirEcheances(pret: PretResponse): void {
    if (this.pretSelectionneId() === pret.id) {
      this.pretSelectionneId.set(null);
      this.echeances.set([]);
      return;
    }

    this.pretSelectionneId.set(pret.id);
    this.chargementEcheances.set(true);
    this.erreurRemboursement.set(null);

    this.pretService.getEcheances(pret.id).subscribe({
      next: (echeances) => {
        this.echeances.set(echeances);
        this.chargementEcheances.set(false);
      },
      error: () => this.chargementEcheances.set(false),
    });
  }

  payerEcheance(pretId: number, echeanceId: number): void {
    this.erreurRemboursement.set(null);

    this.pretService.rembourser(pretId, { modalite: 'MENSUEL', echeanceId }).subscribe({
      next: () => {
        this.chargerPrets();
        this.pretService.getEcheances(pretId).subscribe((echeances) => this.echeances.set(echeances));
      },
      error: (err) => this.erreurRemboursement.set(err.error?.message ?? 'Le paiement a échoué.'),
    });
  }

  rembourserTotal(pretId: number): void {
    this.erreurRemboursement.set(null);

    this.pretService.rembourser(pretId, { modalite: 'TOTAL' }).subscribe({
      next: () => {
        this.chargerPrets();
        this.pretSelectionneId.set(null);
        this.echeances.set([]);
      },
      error: (err) => this.erreurRemboursement.set(err.error?.message ?? 'Le remboursement a échoué.'),
    });
  }

  classesStatut(statut: string): string {
    switch (statut) {
      case 'EN_ATTENTE': return 'bg-amber-100 text-amber-800';
      case 'VALIDE': return 'bg-emerald-100 text-emerald-800';
      case 'REJETE': return 'bg-rose-100 text-rose-800';
      case 'SOLDE': return 'bg-slate-200 text-slate-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  }

  classesEcheance(statut: string): string {
    switch (statut) {
      case 'PAYEE': return 'bg-emerald-100 text-emerald-800';
      case 'RETARD': return 'bg-rose-100 text-rose-800';
      default: return 'bg-slate-100 text-slate-700';
    }
  }
}