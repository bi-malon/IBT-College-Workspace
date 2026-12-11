import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';

export class ListDishesQuery {
  @IsOptional()
  @Type(() => Number) // query strings arrive as text
  @IsInt()
  @Min(1)
  restaurantId?: number;
}
