import { Injectable, signal } from '@angular/core';
import { Categorie } from '../modeles/categorie';
import { EVENEMENTS_INITIAUX } from '../donnees/evenements';
import { Evenement } from '../modeles/evenement';

export type NouvelEvenement = Omit<Evenement, 'id' | 'placesReservees'>;

@Injectable({ providedIn: 'root' })
export class Evenements {
  private readonly _evenements = signal<Evenement[]>(EVENEMENTS_INITIAUX.map((evenement) => ({ ...evenement })));
  readonly evenements = this._evenements.asReadonly();

  getEvenement(id: number): Evenement | undefined {
    return this._evenements().find((evenement) => evenement.id === id);
  }

  getEvenementParId(id: number): Evenement | undefined {
    return this.getEvenement(id);
  }

  ajouter(evenement: Evenement): void {
    this._evenements.update((evenements) => [...evenements, { ...evenement }]);
  }

  creer(donnees: NouvelEvenement): Evenement {
    this.validerCreation(donnees);
    const evenements = this._evenements();
    const evenement: Evenement = {
      ...donnees,
      id: evenements.reduce((maximum, item) => Math.max(maximum, item.id), 0) + 1,
      placesReservees: 0,
    };
    this._evenements.update((actuels) => [...actuels, evenement]);
    return evenement;
  }

  modifier(evenementModifie: Evenement): void {
    this._evenements.update((evenements) =>
      evenements.map((evenement) => evenement.id === evenementModifie.id ? { ...evenementModifie } : evenement),
    );
  }

  supprimer(id: number): void {
    this._evenements.update((evenements) => evenements.filter((evenement) => evenement.id !== id));
  }

  placesRestantes(evenement: Evenement): number {
    return Math.max(0, evenement.capacite - evenement.placesReservees);
  }

  estPasse(evenement: Evenement, maintenant = new Date()): boolean {
    return new Date(evenement.date).getTime() < maintenant.getTime();
  }

  private validerCreation(donnees: NouvelEvenement): void {
    const date = new Date(donnees.date).getTime();
    const categories: Categorie[] = ['atelier', 'conference', 'competition', 'sortie'];
    if (donnees.titre.trim().length < 5 || donnees.titre.trim().length > 60) {
      throw new Error('Le titre doit contenir entre 5 et 60 caractères.');
    }
    if (donnees.description.trim().length < 20) {
      throw new Error('La description doit contenir au moins 20 caractères.');
    }
    if (!categories.includes(donnees.categorie)) {
      throw new Error('La catégorie sélectionnée est invalide.');
    }
    if (!donnees.club.trim() || !donnees.lieu.trim()) {
      throw new Error('Le club et le lieu sont obligatoires.');
    }
    if (!Number.isFinite(date) || date <= Date.now()) {
      throw new Error('La date de l’événement doit être dans le futur.');
    }
    if (!Number.isInteger(donnees.capacite) || donnees.capacite < 5) {
      throw new Error('La capacité doit être un entier d’au moins 5.');
    }
  }
}
