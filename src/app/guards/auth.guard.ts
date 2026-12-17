import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Session } from '../services/session';

export const authGuard: CanActivateFn = (_route, state) => {
  const session = inject(Session);
  if (session.estConnecte()) return true;

  return inject(Router).createUrlTree(['/connexion'], {
    queryParams: { retour: state.url },
  });
};
