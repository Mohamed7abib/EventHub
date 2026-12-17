import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { Session } from '../services/session';

export const organisateurGuard: CanActivateChildFn = (_route, state) => {
  const session = inject(Session);
  if (!session.estConnecte()) {
    return inject(Router).createUrlTree(['/connexion'], {
      queryParams: { retour: state.url },
    });
  }

  return session.estOrganisateur() || inject(Router).createUrlTree(['/evenements']);
};
