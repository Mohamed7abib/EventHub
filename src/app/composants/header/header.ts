import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Reservations } from '../../services/reservations';
import { Session } from '../../services/session';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  readonly session = inject(Session);
  readonly reservations = inject(Reservations);
  private readonly router = inject(Router);

  get nombreReservations(): number {
    const utilisateur = this.session.utilisateur();
    return utilisateur ? this.reservations.nombreReservations(utilisateur.email) : 0;
  }

  deconnecter(): void {
    this.session.deconnecter();
    void this.router.navigateByUrl('/evenements');
  }
}
