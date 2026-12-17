import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Evenements } from '../../services/evenements';
import { Reservations } from '../../services/reservations';
import { Session } from '../../services/session';

@Component({
  selector: 'app-mes-reservations',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './mes-reservations.html',
  styleUrl: './mes-reservations.css',
})
export class MesReservations {
  private readonly session = inject(Session);
  private readonly reservations = inject(Reservations);
  private readonly evenements = inject(Evenements);

  readonly reservationsUtilisateur = computed(() => {
    const utilisateur = this.session.utilisateur();
    if (!utilisateur) return [];

    return this.reservations.reservationsUtilisateur(utilisateur.email).map((reservation) => ({
      reservation,
      evenement: this.evenements.getEvenement(reservation.evenementId),
    }));
  });

  annuler(id: number): void {
    const utilisateur = this.session.utilisateur();
    if (utilisateur) this.reservations.annuler(id, utilisateur.email);
  }
}
