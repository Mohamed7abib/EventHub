import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { Connexion } from './pages/connexion/connexion';
import { Page404 } from './pages/page-404/page-404';
import { EvenementsPage } from './pages/evenements/evenements';
import { Session } from './services/session';

describe('Phase 4 authentication and guards', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    });
  });

  it('authenticates the demo accounts with their distinct roles and rejects wrong credentials', () => {
    const session = TestBed.inject(Session);

    expect(session.connecter('etudiant@iset.tn', 'etudiant123')).toBe(true);
    expect(session.role()).toBe('etudiant');
    session.deconnecter();

    expect(session.connecter('club@iset.tn', 'club123')).toBe(true);
    expect(session.role()).toBe('organisateur');
    expect(session.connecter('club@iset.tn', 'wrong')).toBe(false);
    expect(session.role()).toBe('organisateur');
  });

  it('redirects an anonymous visitor to login and restores the requested URL', async () => {
    const harness = await RouterTestingHarness.create();
    const router = TestBed.inject(Router);

    await harness.navigateByUrl('/organisateur/evenements/nouveau', Connexion);
    expect(router.parseUrl(router.url).queryParams['retour'])
      .toBe('/organisateur/evenements/nouveau');

    const connexion = harness.routeDebugElement?.componentInstance as Connexion;
    connexion.formulaire.setValue({ email: 'club@iset.tn', motDePasse: 'club123' });
    connexion.soumettre();
    await harness.fixture.whenStable();

    expect(router.url).toBe('/organisateur/evenements/nouveau');
    expect(harness.routeDebugElement?.componentInstance).toBeInstanceOf(Page404);
  });

  it('shows an error for incorrect credentials and sends a student away from organizer routes', async () => {
    const harness = await RouterTestingHarness.create('/connexion');
    const router = TestBed.inject(Router);
    const connexion = harness.routeDebugElement?.componentInstance as Connexion;

    connexion.formulaire.setValue({ email: 'etudiant@iset.tn', motDePasse: 'bad-password' });
    connexion.soumettre();
    expect(connexion.erreur()).toContain('incorrect');

    connexion.formulaire.setValue({ email: 'etudiant@iset.tn', motDePasse: 'etudiant123' });
    connexion.soumettre();
    await harness.fixture.whenStable();
    await router.navigateByUrl('/organisateur/evenements/nouveau');

    expect(router.url).toBe('/evenements');
    expect(harness.routeDebugElement?.componentInstance).toBeInstanceOf(EvenementsPage);
  });
});
