import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Evenements } from '../../services/evenements';
import { Reservations } from '../../services/reservations';
import { Session } from '../../services/session';
import { EtatPlacesPipe } from '../../pipes/etat-places.pipe';
import { nomCompletValidator, placesRestantesValidator } from '../../validateurs/reservation-validators';

@Component({
  selector: 'app-reservation-evenement',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule, RouterLink, EtatPlacesPipe],
  templateUrl: './reservation-evenement.html',
  styleUrl: './reservation-evenement.css',
})
export class ReservationEvenement implements OnInit {
  readonly id = input.required<string>();
  private readonly formBuilder = inject(FormBuilder);
  private readonly evenements = inject(Evenements);
  private readonly reservations = inject(Reservations);
  private readonly session = inject(Session);

  readonly evenement = computed(() => {
    const id = Number(this.id());
    return Number.isInteger(id) ? this.evenements.getEvenement(id) : undefined;
  });
  readonly placesRestantes = computed(() => {
    const evenement = this.evenement();
    return evenement ? this.evenements.placesRestantes(evenement) : 0;
  });
  readonly estPasse = computed(() => {
    const evenement = this.evenement();
    return evenement ? this.evenements.estPasse(evenement) : false;
  });
  readonly confirmation = signal(false);
  readonly erreurReservation = signal('');

  readonly formulaire = this.formBuilder.nonNullable.group({
    nomComplet: [
      this.session.utilisateur()?.nom ?? '',
      [Validators.required, nomCompletValidator()],
    ],
    telephone: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
    nbPlaces: [1, [Validators.required, Validators.min(1), Validators.max(4)]],
    reglementAccepte: [false, Validators.requiredTrue],
  });

  ngOnInit(): void {
    this.formulaire.controls.nbPlaces.addValidators(
      placesRestantesValidator(this.placesRestantes()),
    );
    this.formulaire.controls.nbPlaces.updateValueAndValidity({ emitEvent: false });
  }

  soumettre(): void {
    this.erreurReservation.set('');
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }

    const evenement = this.evenement();
    const utilisateur = this.session.utilisateur();
    if (!evenement || !utilisateur || this.evenements.estPasse(evenement)) {
      this.erreurReservation.set('Cette réservation ne peut pas être effectuée.');
      return;
    }

    const { telephone, nbPlaces } = this.formulaire.getRawValue();
    const reussie = this.reservations.reserver({
      evenementId: evenement.id,
      email: utilisateur.email,
      telephone,
      nbPlaces,
    });

    if (!reussie) {
      this.formulaire.controls.nbPlaces.setValidators([
        Validators.required,
        Validators.min(1),
        Validators.max(4),
        placesRestantesValidator(this.placesRestantes()),
      ]);
      this.formulaire.controls.nbPlaces.updateValueAndValidity();
      this.formulaire.controls.nbPlaces.markAsTouched();
      this.erreurReservation.set('Le nombre de places disponibles a changé. Vérifiez la quantité demandée.');
      return;
    }

    this.confirmation.set(true);
  }
}
