import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Session } from '../../services/session';

@Component({
  selector: 'app-connexion',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './connexion.html',
  styleUrl: './connexion.css',
})
export class Connexion {
  private readonly formBuilder = inject(FormBuilder);
  private readonly session = inject(Session);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly erreur = signal('');
  readonly formulaire = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', Validators.required],
  });

  soumettre(): void {
    this.erreur.set('');
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }

    const { email, motDePasse } = this.formulaire.getRawValue();
    if (!this.session.connecter(email, motDePasse)) {
      this.erreur.set('Adresse e-mail ou mot de passe incorrect.');
      return;
    }

    const retour = this.route.snapshot.queryParamMap.get('retour');
    const destination = retour?.startsWith('/') && !retour.startsWith('//') && retour !== '/connexion'
      ? retour
      : '/evenements';
    void this.router.navigateByUrl(destination);
  }
}
