import { Injectable, computed, signal } from '@angular/core';
import { Utilisateur } from '../modeles/utilisateur';

@Injectable({ providedIn: 'root' })
export class Session {
  private readonly _utilisateur = signal<Utilisateur | null>(null);
  readonly utilisateur = this._utilisateur.asReadonly();
  readonly connecte = computed(() => this._utilisateur() !== null);
  readonly role = computed(() => this._utilisateur()?.role ?? null);

  connecter(email: string, motDePasse: string): boolean {
    const compte = COMPTES_DEMO.find(
      (candidat) => candidat.email === email && candidat.motDePasse === motDePasse,
    );
    if (!compte) return false;

    this._utilisateur.set({ ...compte.utilisateur });
    return true;
  }

  deconnecter(): void {
    this._utilisateur.set(null);
  }

  estOrganisateur(): boolean {
    return this.role() === 'organisateur';
  }

  estConnecte(): boolean {
    return this.connecte();
  }
}

const COMPTES_DEMO: readonly {
  email: string;
  motDePasse: string;
  utilisateur: Utilisateur;
}[] = [
  {
    email: 'etudiant@iset.tn',
    motDePasse: 'etudiant123',
    utilisateur: { email: 'etudiant@iset.tn', nom: 'Etudiant ISET', role: 'etudiant' },
  },
  {
    email: 'club@iset.tn',
    motDePasse: 'club123',
    utilisateur: { email: 'club@iset.tn', nom: 'Club Organisateur', role: 'organisateur' },
  },
];
