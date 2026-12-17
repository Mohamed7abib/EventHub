import { TestBed } from '@angular/core/testing';
import { Evenements } from './services/evenements';
import { Reservations } from './services/reservations';

describe('Phase 7 local persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('restores added events from localStorage when the service is recreated', () => {
    const evenements = TestBed.inject(Evenements);
    const nouvelEvenement = evenements.creer({
      titre: 'Rencontre des associations',
      description: 'Un événement pour présenter les associations du campus.',
      categorie: 'sortie',
      club: 'Club Campus',
      date: new Date(Date.now() + 86_400_000).toISOString(),
      lieu: 'Cour centrale',
      capacite: 20,
      gratuit: true,
    });

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const reloaded = TestBed.inject(Evenements);
    expect(reloaded.getEvenement(nouvelEvenement.id)).toEqual(nouvelEvenement);
  });

  it('restores reservations and their updated event capacity', () => {
    const evenements = TestBed.inject(Evenements);
    const reservations = TestBed.inject(Reservations);
    const initialPlaces = evenements.getEvenement(1)!.placesReservees;

    expect(reservations.reserver({
      evenementId: 1,
      email: 'etudiant@iset.tn',
      telephone: '12345678',
      nbPlaces: 2,
    })).toBe(true);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const reloadedEvenements = TestBed.inject(Evenements);
    const reloadedReservations = TestBed.inject(Reservations);
    expect(reloadedEvenements.getEvenement(1)?.placesReservees).toBe(initialPlaces + 2);
    expect(reloadedReservations.reservationsUtilisateur('etudiant@iset.tn')).toHaveLength(1);

    const savedReservation = reloadedReservations.reservationsUtilisateur('etudiant@iset.tn')[0];
    expect(reloadedReservations.annuler(savedReservation.id, 'etudiant@iset.tn')).toBe(true);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const afterCancellation = TestBed.inject(Reservations);
    const afterCancellationEvents = TestBed.inject(Evenements);
    expect(afterCancellation.reservations()).toHaveLength(0);
    expect(afterCancellationEvents.getEvenement(1)?.placesReservees).toBe(initialPlaces);
  });
});
