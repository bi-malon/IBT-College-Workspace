import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsEmail,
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
  /** A dish on the menu of the restaurant being ordered from. @example 1 */
  @IsInt()
  @IsPositive()
  dishId!: number;

  /** 1 to 20. @example 2 */
  @IsInt()
  @Min(1)
  @Max(20)
  quantity!: number;
}

export class CreateOrderDto {
  /** 2 to 80 characters. @example "Abebe Bekele" */
  @IsString()
  @Length(2, 80)
  customer!: string;

  /** TeleBirr number: 09xxxxxxxx or +2519xxxxxxxx. @example "0912345678" */
  @IsTeleBirrNumber()
  phone!: string;

  /** Where the confirmation email goes. Optional. @example "abebe@example.et" */
  @IsOptional()
  @IsEmail()
  email?: string;

  /** The restaurant to order from. It must exist (404) and be open (409). @example 1 */
  @IsInt()
  @IsPositive()
  restaurantId!: number;

  /** Delivery area. */
  @ApiProperty({ enum: AREAS, example: 'Bole' })
  @IsIn(AREAS)
  area!: Area;

  /** At least one line. The same dish may appear only once: raise the quantity instead. */
  @ApiProperty({
    type: [OrderLineDto],
    minItems: 1,
    example: [{ dishId: 1, quantity: 2 }],
  })
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true }) // descend into each item
  @Type(() => OrderLineDto) // build each item as this class
  @Validate(NoDuplicateDishes)
  lines!: OrderLineDto[];

  /** Set to true to schedule the order; then scheduledFor is required. @example false */
  @IsOptional() // must come first
  @IsBoolean()
  isScheduled?: boolean;

  // No @IsOptional here: the rule itself decides when the field is required.
  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    description:
      'Required, and must be in the future, when isScheduled is true. Ignored otherwise.',
    example: '2030-01-01T09:00:00.000Z',
  })
  @Type(() => Date)
  @Validate(ScheduledNeedsTime)
  scheduledFor?: Date;
}
