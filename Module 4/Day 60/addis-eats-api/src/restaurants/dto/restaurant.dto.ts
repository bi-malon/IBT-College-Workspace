import { ApiProperty } from '@nestjs/swagger';
import { AREAS } from '../restaurant.types';
import type { Area } from '../restaurant.types';

export class RestaurantDto {
  /** Assigned by the server. @example 1 */
  id!: number;

  /** @example "Yod Abyssinia" */
  name!: string;

  /** One of the four Addis Ababa delivery areas. */
  @ApiProperty({ enum: AREAS, example: 'Bole' })
  area!: Area;

  /** Closed restaurants still appear in lists; check this before ordering. @example true */
  isOpen!: boolean;
}
