import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const dateFuture: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const valeur = String(control.value ?? '');
  if (!valeur) return null;

  const date = new Date(valeur).getTime();
  return Number.isFinite(date) && date > Date.now() ? null : { dateFuture: true };
};

export const capaciteEntiere: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const valeur = control.value;
  if (valeur === null || valeur === '') return null;
  return Number.isInteger(Number(valeur)) ? null : { entier: true };
};
