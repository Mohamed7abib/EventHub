import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { organisateurGuard } from './guards/organisateur.guard';
import { EvenementsPage } from './pages/evenements/evenements';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'evenements' },
  { path: 'evenements', component: EvenementsPage },
  {
    path: 'connexion',
    loadComponent: () =>
      import('./pages/connexion/connexion')
        .then((module) => module.Connexion),
  },
  {
    path: 'evenements/:id',
    loadComponent: () =>
      import('./pages/detail-evenement/detail-evenement')
        .then((module) => module.DetailEvenement),
  },
  {
    path: 'organisateur',
    canActivate: [authGuard],
    canActivateChild: [organisateurGuard],
    children: [
      {
        path: '**',
        loadComponent: () =>
          import('./pages/page-404/page-404')
            .then((module) => module.Page404),
      },
    ],
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/page-404/page-404')
        .then((module) => module.Page404),
  },
];
