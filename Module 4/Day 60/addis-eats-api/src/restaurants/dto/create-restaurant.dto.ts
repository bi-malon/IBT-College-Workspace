import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsOptional, IsString, Length } from 'class-validator';
import { AREAS } from '../restaurant.types';
import type { Area } from '../restaurant.types';

export class CreateRestaurantDto {
  /** Must be unique (case-insensitive). 2 to 80 characters. @example "Sishu" */
  @IsString()
  @Length(2, 80)
  name!: string;

  /** One of the four Addis Ababa delivery areas. */
  @ApiProperty({ enum: AREAS, example: 'Kazanchis' })
  @IsIn(AREAS)
  area!: Area;

  /** Defaults to true when omitted. @example true */
  @IsBoolean()
  @IsOptional()
  isOpen?: boolean;
}
