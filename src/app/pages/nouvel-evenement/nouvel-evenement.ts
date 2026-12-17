import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Categorie } from '../../modeles/categorie';
import { Evenements } from '../../services/evenements';
import { capaciteEntiere, dateFuture } from '../../validateurs/evenement-validators';

@Component({
  selector: 'app-nouvel-evenement',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './nouvel-evenement.html',
  styleUrl: './nouvel-evenement.css',
})
export class NouvelEvenement {
  private readonly formBuilder = inject(FormBuilder);
  private readonly evenements = inject(Evenements);
  private readonly router = inject(Router);

  readonly erreur = signal('');
  readonly formulaire = this.formBuilder.nonNullable.group({
    titre: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(60)]],
    description: ['', [Validators.required, Validators.minLength(20)]],
    categorie: ['atelier' as Categorie, Validators.required],
    club: ['', Validators.required],
    lieu: ['', Validators.required],
    date: ['', [Validators.required, dateFuture]],
    capacite: [5, [Validators.required, Validators.min(5), capaciteEntiere]],
    gratuit: [false],
  });

  publier(): void {
    this.erreur.set('');
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }

    const valeurs = this.formulaire.getRawValue();
    try {
      const evenement = this.evenements.creer({
        ...valeurs,
        date: new Date(valeurs.date).toISOString(),
      });
      void this.router.navigate(['/evenements', evenement.id]);
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      this.erreur.set(error.message);
    }
  }
}
