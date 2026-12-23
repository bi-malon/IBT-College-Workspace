import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { AREAS } from '../restaurant.types';
import type { Area } from '../restaurant.types';

/** ?area=Adama must be a 400, not an empty list. */
export class ListRestaurantsQuery {
  /** Only restaurants in this area. Anything else is a 400, not an empty list. */
  @ApiPropertyOptional({ enum: AREAS, example: 'Bole' })
  @IsOptional()
  @IsIn(AREAS)
  area?: Area;
}
