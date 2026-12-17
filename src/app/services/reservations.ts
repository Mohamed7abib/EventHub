import { Injectable, inject, signal } from '@angular/core';
import { Reservation } from '../modeles/reservation';
import { Evenements } from './evenements';
import { StockageLocal } from './stockage-local';

const CLE_RESERVATIONS = 'eventhub.reservations.v1';

@Injectable({ providedIn: 'root' })
export class Reservations {
  private readonly evenements = inject(Evenements);
  private readonly stockage = inject(StockageLocal);
  private readonly _reservations = signal<Reservation[]>(
    this.stockage.lire(CLE_RESERVATIONS, estListeReservations, () => [])
      .map((reservation) => ({ ...reservation })),
  );
  readonly reservations = this._reservations.asReadonly();

  reserver(reservation: Omit<Reservation, 'id' | 'dateReservation'>): boolean {
    const evenement = this.evenements.getEvenement(reservation.evenementId);
    if (
      !evenement ||
      !Number.isInteger(reservation.nbPlaces) ||
      reservation.nbPlaces < 1 ||
      reservation.nbPlaces > 4 ||
      this.evenements.estPasse(evenement)
    ) return false;

    const placesRestantes = this.evenements.placesRestantes(evenement);
    if (placesRestantes < reservation.nbPlaces) return false;

    const nouvelleReservation: Reservation = {
      ...reservation,
      id: this.prochainId(),
      dateReservation: new Date().toISOString(),
    };
    this.remplacerReservations([...this._reservations(), nouvelleReservation]);
    this.evenements.modifier({
      ...evenement,
      placesReservees: evenement.placesReservees + reservation.nbPlaces,
    });
    return true;
  }

  annuler(id: number, email?: string): boolean {
    const reservation = this._reservations().find((item) => item.id === id);
    if (!reservation || (email !== undefined && reservation.email !== email)) return false;

    this.remplacerReservations(this._reservations().filter((item) => item.id !== id));
    const evenement = this.evenements.getEvenement(reservation.evenementId);
    if (evenement) {
      this.evenements.modifier({
        ...evenement,
        placesReservees: Math.max(0, evenement.placesReservees - reservation.nbPlaces),
      });
    }
    return true;
  }

  reservationsUtilisateur(email: string): Reservation[] {
    return this._reservations().filter((reservation) => reservation.email === email);
  }

  nombreReservations(email: string): number {
    return this.reservationsUtilisateur(email).length;
  }

  private prochainId(): number {
    return this._reservations().reduce((maximum, reservation) => Math.max(maximum, reservation.id), 0) + 1;
  }

  private remplacerReservations(reservations: Reservation[]): void {
    const copie = reservations.map((reservation) => ({ ...reservation }));
    this._reservations.set(copie);
    this.stockage.enregistrer(CLE_RESERVATIONS, copie);
  }
}

function estListeReservations(valeur: unknown): valeur is Reservation[] {
  return Array.isArray(valeur) && valeur.every(estReservation);
}

function estReservation(valeur: unknown): valeur is Reservation {
  if (typeof valeur !== 'object' || valeur === null || Array.isArray(valeur)) return false;
  const reservation = valeur as Record<string, unknown>;
  return Number.isInteger(reservation['id']) &&
    Number.isInteger(reservation['evenementId']) &&
    typeof reservation['email'] === 'string' &&
    Number.isInteger(reservation['nbPlaces']) &&
    typeof reservation['telephone'] === 'string' &&
    typeof reservation['dateReservation'] === 'string';
}
