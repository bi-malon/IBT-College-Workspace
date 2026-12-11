import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Length,
  Max,
  Min,
  Validate,
  ValidateNested,
} from 'class-validator';
import { IsTeleBirrNumber } from '../../common/validators/is-telebirr-number';
import { NoDuplicateDishes } from '../../common/validators/no-duplicate-dishes.constraint';
import { ScheduledNeedsTime } from '../../common/validators/scheduled-needs-time.constraint';
import { AREAS } from '../../restaurants/restaurant.types';
import type { Area } from '../../restaurants/restaurant.types';

export class OrderLineDto {
  @IsInt()
  @IsPositive()
  dishId!: number;

  @IsInt()
  @Min(1)
  @Max(20)
  quantity!: number;
}

export class CreateOrderDto {
  @IsString()
  @Length(2, 80)
  customer!: string;

  @IsTeleBirrNumber()
  phone!: string;

  @IsInt()
  @IsPositive()
  restaurantId!: number;

  @IsIn(AREAS)
  area!: Area;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true }) // descend into each item
  @Type(() => OrderLineDto) // build each item as this class
  @Validate(NoDuplicateDishes)
  lines!: OrderLineDto[];

  @IsOptional() // must come first
  @IsBoolean()
  isScheduled?: boolean;

  // No @IsOptional here: the rule itself decides when the field is required.
  @Type(() => Date)
  @Validate(ScheduledNeedsTime)
  scheduledFor?: Date;
}
