import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function nomCompletValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const nom = String(control.value ?? '').trim();
    return nom.split(/\s+/).filter(Boolean).length >= 2 ? null : { nomComplet: true };
  };
}

export function placesDisponibles(placesRestantes: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const nombre = Number(control.value);
    if (!Number.isInteger(nombre) || nombre < 1 || nombre > 4) return null;
    return nombre <= placesRestantes ? null : { placesInsuffisantes: { placesRestantes } };
  };
}

export const placesRestantesValidator = placesDisponibles;
