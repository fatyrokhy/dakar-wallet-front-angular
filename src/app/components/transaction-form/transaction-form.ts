import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { catchError, map, of, switchMap, timer } from 'rxjs';
import { CompteService } from '../../services/compte';
import { TransactionService } from '../../services/transaction';

@Component({
  selector: 'app-transaction-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './transaction-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionForm {
  private readonly fb = inject(FormBuilder);
  private readonly compteService = inject(CompteService);
  private readonly transactionService = inject(TransactionService);

  readonly virementReussi = output<void>();

  readonly enCours = signal(false);
  readonly erreur = signal<string | null>(null);
  readonly nomBeneficiaire = signal<string | null>(null);
  readonly rechercheEnCours = signal(false);

  private readonly beneficiaireValidator: AsyncValidatorFn = (control: AbstractControl) => {
    const numeroCompte = control.value as string;

    if (!numeroCompte || numeroCompte.trim().length < 3) {
      this.nomBeneficiaire.set(null);
      return of(null);
    }

    this.rechercheEnCours.set(true);

    return timer(400).pipe(
      switchMap(() => this.compteService.rechercherBeneficiaire(numeroCompte)),
      map((beneficiaire) => {
        this.rechercheEnCours.set(false);
        this.nomBeneficiaire.set(beneficiaire.nomComplet);
        return null;
      }),
      catchError(() => {
        this.rechercheEnCours.set(false);
        this.nomBeneficiaire.set(null);
        return of({ beneficiaireIntrouvable: true });
      }),
    );
  };

  readonly form = this.fb.nonNullable.group({
    numeroCompteDestinataire: [
      '',
      [Validators.required],
      [this.beneficiaireValidator],
    ],
    montant: [0, [Validators.required, Validators.min(1)]],
    motif: [''],
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.enCours.set(true);
    this.erreur.set(null);

    this.transactionService.effectuerVirement(this.form.getRawValue()).subscribe({
      next: () => {
        this.enCours.set(false);
        this.form.reset({ montant: 0 });
        this.nomBeneficiaire.set(null);
        this.virementReussi.emit();
      },
      error: (err) => {
        this.enCours.set(false);
        this.erreur.set(err.error?.message ?? 'Le virement a échoué.');
      },
    });
  }
}