import { FormControl } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { Evenements } from './services/evenements';
import { Session } from './services/session';
import { dateFuture } from './validateurs/evenement-validators';
import { NouvelEvenement } from './pages/nouvel-evenement/nouvel-evenement';

describe('Phase 6 event creation', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
  });

  it('rejects a past date and accepts a future date', () => {
    const passe = new FormControl(new Date(Date.now() - 60_000).toISOString().slice(0, 16), dateFuture);
    const futur = new FormControl(new Date(Date.now() + 86_400_000).toISOString().slice(0, 16), dateFuture);

    expect(passe.hasError('dateFuture')).toBe(true);
    expect(futur.valid).toBe(true);
  });

  it('protects the creation route from students', async () => {
    const session = TestBed.inject(Session);
    session.connecter('etudiant@iset.tn', 'etudiant123');
    const harness = await RouterTestingHarness.create();
    const router = TestBed.inject(Router);

    await harness.navigateByUrl('/organisateur/nouveau');
    expect(router.url).toBe('/evenements');
  });

  it('validates and publishes an event as an organizer', async () => {
    const session = TestBed.inject(Session);
    expect(session.connecter('club@iset.tn', 'club123')).toBe(true);
    const evenements = TestBed.inject(Evenements);
    const initialCount = evenements.evenements().length;
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/organisateur/nouveau', NouvelEvenement);

    expect(page.formulaire.invalid).toBe(true);
    page.publier();
    expect(page.formulaire.controls.titre.touched).toBe(true);

    const dateFutureLocale = new Date(Date.now() + 86_400_000 - new Date().getTimezoneOffset() * 60_000)
      .toISOString()
      .slice(0, 16);
    page.formulaire.setValue({
      titre: 'Forum des clubs',
      description: 'Une rencontre pour découvrir les clubs du campus.',
      categorie: 'sortie',
      club: 'Club Vie Étudiante',
      lieu: 'Hall principal',
      date: dateFutureLocale,
      capacite: 25,
      gratuit: true,
    });
    expect(page.formulaire.valid).toBe(true);

    page.publier();
    await harness.fixture.whenStable();

    const nouvelEvenement = evenements.evenements().find((evenement) => evenement.titre === 'Forum des clubs');
    expect(evenements.evenements()).toHaveLength(initialCount + 1);
    expect(nouvelEvenement?.placesReservees).toBe(0);
    expect(nouvelEvenement?.capacite).toBe(25);
    expect(TestBed.inject(Router).url).toBe(`/evenements/${nouvelEvenement?.id}`);
  });
});
