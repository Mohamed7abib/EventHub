import { Injectable, inject, signal } from '@angular/core';
import { Categorie } from '../modeles/categorie';
import { EVENEMENTS_INITIAUX } from '../donnees/evenements';
import { Evenement } from '../modeles/evenement';
import { StockageLocal } from './stockage-local';

export type NouvelEvenement = Omit<Evenement, 'id' | 'placesReservees'>;

const CLE_EVENEMENTS = 'eventhub.evenements.v1';

@Injectable({ providedIn: 'root' })
export class Evenements {
  private readonly stockage = inject(StockageLocal);
  private readonly _evenements = signal<Evenement[]>(
    this.stockage.lire(CLE_EVENEMENTS, estListeEvenements, () =>
      EVENEMENTS_INITIAUX.map((evenement) => ({ ...evenement })),
    ).map((evenement) => ({ ...evenement })),
  );
  readonly evenements = this._evenements.asReadonly();

  getEvenement(id: number): Evenement | undefined {
    return this._evenements().find((evenement) => evenement.id === id);
  }

  getEvenementParId(id: number): Evenement | undefined {
    return this.getEvenement(id);
  }

  ajouter(evenement: Evenement): void {
    this.remplacerEvenements([...this._evenements(), { ...evenement }]);
  }

  creer(donnees: NouvelEvenement): Evenement {
    this.validerCreation(donnees);
    const evenements = this._evenements();
    const evenement: Evenement = {
      ...donnees,
      id: evenements.reduce((maximum, item) => Math.max(maximum, item.id), 0) + 1,
      placesReservees: 0,
    };
    this.remplacerEvenements([...evenements, evenement]);
    return evenement;
  }

  modifier(evenementModifie: Evenement): void {
    this.remplacerEvenements(
      this._evenements().map((evenement) =>
        evenement.id === evenementModifie.id ? { ...evenementModifie } : evenement,
      ),
    );
  }

  supprimer(id: number): void {
    this.remplacerEvenements(this._evenements().filter((evenement) => evenement.id !== id));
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

  private remplacerEvenements(evenements: Evenement[]): void {
    const copie = evenements.map((evenement) => ({ ...evenement }));
    this._evenements.set(copie);
    this.stockage.enregistrer(CLE_EVENEMENTS, copie);
  }
}

function estListeEvenements(valeur: unknown): valeur is Evenement[] {
  return Array.isArray(valeur) && valeur.every(estEvenement);
}

function estEvenement(valeur: unknown): valeur is Evenement {
  if (!estObjet(valeur)) return false;
  return Number.isInteger(valeur['id']) &&
    typeof valeur['titre'] === 'string' &&
    typeof valeur['description'] === 'string' &&
    estCategorie(valeur['categorie']) &&
    typeof valeur['club'] === 'string' &&
    typeof valeur['date'] === 'string' &&
    typeof valeur['lieu'] === 'string' &&
    Number.isInteger(valeur['capacite']) &&
    Number.isInteger(valeur['placesReservees']) &&
    typeof valeur['gratuit'] === 'boolean';
}

function estCategorie(valeur: unknown): valeur is Categorie {
  return valeur === 'atelier' || valeur === 'conference' ||
    valeur === 'competition' || valeur === 'sortie';
}

function estObjet(valeur: unknown): valeur is Record<string, unknown> {
  return typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur);
}
