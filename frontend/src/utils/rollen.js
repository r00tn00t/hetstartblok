export const ROL_LABEL = {
  ouder: 'Ouder',
  vrijwilliger: 'Vrijwilliger',
  coordinator: 'Coördinator',
  directie: 'Directie',
};

export const LOCATIES = [
  'Pijnacker', 'Rotterdam', 'Zoetermeer', 'Delft',
  'Naaldwijk', 'Poortugaal', 'Schiedam', 'Vlaardingen',
];

export const ACTIVITEITEN = [
  'zwemles', 'ouder-kind', 'zeemeermin', 'aquafit',
  'trimzwemmen', 'recreatief', 'conditie-techniek', 'banenzwemmen',
];

export const magAanmaken  = (rol) => ['coordinator', 'directie'].includes(rol);
export const magBewerken  = (rol) => ['vrijwilliger', 'coordinator', 'directie'].includes(rol);
export const magVerwijderen = (rol) => ['coordinator', 'directie'].includes(rol);
export const magZwemkaart = (rol) => ['vrijwilliger', 'coordinator', 'directie'].includes(rol);
export const magGebruikers = (rol) => rol === 'directie';
export const magBadindeling = (rol) => ['coordinator', 'directie'].includes(rol);
