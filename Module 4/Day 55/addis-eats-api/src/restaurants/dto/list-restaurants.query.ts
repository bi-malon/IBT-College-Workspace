import { IsIn, IsOptional } from 'class-validator';
import { AREAS } from '../restaurant.types';
import type { Area } from '../restaurant.types';

/** ?area=Adama must be a 400, not an empty list. */
export class ListRestaurantsQuery {
  @IsOptional()
  @IsIn(AREAS)
  area?: Area;
}
