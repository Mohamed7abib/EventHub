import { FormControl } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { MesReservations } from './pages/mes-reservations/mes-reservations';
import { ReservationEvenement } from './pages/reservation-evenement/reservation-evenement';
import { Evenements } from './services/evenements';
import { Reservations } from './services/reservations';
import { Session } from './services/session';
import { nomCompletValidator, placesRestantesValidator } from './validateurs/reservation-validators';

describe('Phase 5 reservations', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
  });

  it('validates full names and remaining seats', () => {
    const nom = new FormControl('', nomCompletValidator());
    expect(nom.hasError('nomComplet')).toBe(true);
    nom.setValue('Nour Ben Ali');
    expect(nom.valid).toBe(true);

    const places = new FormControl(2, placesRestantesValidator(1));
    expect(places.hasError('placesInsuffisantes')).toBe(true);
    places.setValue(1);
    expect(places.valid).toBe(true);
  });

  it('creates a reservation, updates seats and lets only its owner cancel it', () => {
    const service = TestBed.inject(Reservations);
    const evenements = TestBed.inject(Evenements);
    const initial = evenements.getEvenement(1)!;

    expect(service.reserver({
      evenementId: 1,
      email: 'etudiant@iset.tn',
      telephone: '12345678',
      nbPlaces: 2,
    })).toBe(true);
    expect(evenements.getEvenement(1)?.placesReservees).toBe(initial.placesReservees + 2);

    const reservation = service.reservationsUtilisateur('etudiant@iset.tn')[0];
    expect(service.annuler(reservation.id, 'club@iset.tn')).toBe(false);
    expect(service.reservationsUtilisateur('etudiant@iset.tn')).toHaveLength(1);
    expect(service.annuler(reservation.id, 'etudiant@iset.tn')).toBe(true);
    expect(evenements.getEvenement(1)?.placesReservees).toBe(initial.placesReservees);
  });

  it('rejects quantities above four and reservations for a full event', () => {
    const service = TestBed.inject(Reservations);
    expect(service.reserver({
      evenementId: 1,
      email: 'etudiant@iset.tn',
      telephone: '12345678',
      nbPlaces: 5,
    })).toBe(false);
    expect(service.reserver({
      evenementId: 3,
      email: 'etudiant@iset.tn',
      telephone: '12345678',
      nbPlaces: 1,
    })).toBe(false);
  });

  it('completes the reservation form and cancels from the personal list', async () => {
    const session = TestBed.inject(Session);
    expect(session.connecter('etudiant@iset.tn', 'etudiant123')).toBe(true);
    const evenements = TestBed.inject(Evenements);
    const initialPlaces = evenements.getEvenement(1)!.placesReservees;
    const harness = await RouterTestingHarness.create();
    const formPage = await harness.navigateByUrl('/evenements/1/reserver', ReservationEvenement);

    expect(formPage.formulaire.controls.nomComplet.value).toBe('Etudiant ISET');
    formPage.formulaire.setValue({
      nomComplet: 'Etudiant ISET',
      telephone: '12345678',
      nbPlaces: 2,
      reglementAccepte: true,
    });
    formPage.soumettre();

    expect(formPage.confirmation()).toBe(true);
    expect(evenements.getEvenement(1)?.placesReservees).toBe(initialPlaces + 2);

    const liste = await harness.navigateByUrl('/mes-reservations', MesReservations);
    expect(liste.reservationsUtilisateur()).toHaveLength(1);
    liste.annuler(liste.reservationsUtilisateur()[0].reservation.id);
    expect(liste.reservationsUtilisateur()).toHaveLength(0);
    expect(evenements.getEvenement(1)?.placesReservees).toBe(initialPlaces);
  });
});
