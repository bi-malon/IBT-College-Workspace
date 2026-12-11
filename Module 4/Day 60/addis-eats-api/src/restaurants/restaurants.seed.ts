import type { Restaurant } from './restaurant.types';

export const SEED: Restaurant[] = [
  { id: 1, name: 'Yod Abyssinia', area: 'Bole', isOpen: true },
  { id: 2, name: 'Kategna', area: 'Bole', isOpen: true },
  { id: 3, name: 'Habesha 2000', area: 'Kazanchis', isOpen: false },
  { id: 4, name: 'Dashen Traditional', area: 'Piassa', isOpen: true },
  // Exercise 4: one restaurant per area, so ?area= can be tested for all four.
  { id: 5, name: 'Enat Gebeta', area: 'Megenagna', isOpen: true },
];
