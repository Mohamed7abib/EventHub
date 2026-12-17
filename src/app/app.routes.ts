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
    path: 'evenements/:id/reserver',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/reservation-evenement/reservation-evenement')
        .then((module) => module.ReservationEvenement),
  },
  {
    path: 'mes-reservations',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/mes-reservations/mes-reservations')
        .then((module) => module.MesReservations),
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
        path: 'nouveau',
        loadComponent: () =>
          import('./pages/nouvel-evenement/nouvel-evenement')
            .then((module) => module.NouvelEvenement),
      },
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
