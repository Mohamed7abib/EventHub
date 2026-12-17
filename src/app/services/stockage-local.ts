import { Injectable, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class StockageLocal {
  private readonly navigateur = isPlatformBrowser(inject(PLATFORM_ID));

  lire<T>(
    cle: string,
    estValide: (valeur: unknown) => valeur is T,
    valeurParDefaut: () => T,
  ): T {
    if (!this.navigateur) return valeurParDefaut();

    let contenu: string | null;
    try {
      contenu = localStorage.getItem(cle);
    } catch (error) {
      console.error(`Impossible de lire la persistance locale "${cle}".`, error);
      return valeurParDefaut();
    }

    if (contenu === null) return valeurParDefaut();

    let valeur: unknown;
    try {
      valeur = JSON.parse(contenu);
    } catch (error) {
      console.error(`La persistance locale "${cle}" contient un JSON invalide.`, error);
      return valeurParDefaut();
    }

    if (!estValide(valeur)) {
      console.error(`La persistance locale "${cle}" ne respecte pas le format attendu.`);
      return valeurParDefaut();
    }
    return valeur;
  }

  enregistrer(cle: string, valeur: unknown): void {
    if (!this.navigateur) return;
    try {
      localStorage.setItem(cle, JSON.stringify(valeur));
    } catch (error) {
      console.error(`Impossible d’enregistrer la persistance locale "${cle}".`, error);
    }
  }
}
