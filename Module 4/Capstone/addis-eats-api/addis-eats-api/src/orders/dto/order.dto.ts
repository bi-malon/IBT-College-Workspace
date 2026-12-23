import { ApiProperty } from '@nestjs/swagger';
import { AREAS } from '../../restaurants/restaurant.types';
import type { Area } from '../../restaurants/restaurant.types';
import { ORDER_STATUSES } from '../order.types';
import type { OrderStatus } from '../order.types';

export class OrderLineView {
  /** @example 1 */
  dishId!: number;

  /** @example 2 */
  quantity!: number;
}

export class OrderDto {
  /** Assigned by the server. @example 1 */
  id!: number;

  /** @example "Abebe Bekele" */
  customer!: string;

  /** TeleBirr number, exactly as it was sent. @example "0912345678" */
  phone!: string;

  /** Where the confirmation was sent, if given. @example "abebe@example.et" */
  email?: string;

  /** @example 1 */
  restaurantId!: number;

  @ApiProperty({ enum: AREAS, example: 'Bole' })
  area!: Area;

  @ApiProperty({ type: [OrderLineView], example: [{ dishId: 1, quantity: 2 }] })
  lines!: OrderLineView[];

  /** @example false */
  isScheduled!: boolean;

  @ApiProperty({
    type: String,
    nullable: true,
    description:
      'ISO 8601 time the order is for, or null if it is not scheduled.',
    example: '2030-01-01T09:00:00.000Z',
  })
  scheduledFor!: string | null;

  /** Moves only along PENDING -> PREPARING -> ON_THE_WAY -> DELIVERED, or to CANCELLED from PENDING or PREPARING. */
  @ApiProperty({ enum: ORDER_STATUSES, example: 'PENDING' })
  status!: OrderStatus;

  /** Whole santim. 82000 is 820.00 ETB. Computed from the lines; ignored (in fact rejected) if sent. @example 82000 */
  totalSantim!: number;
}
