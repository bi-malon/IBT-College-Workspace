import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { ORDER_STATUSES } from '../order.types';
import type { OrderStatus } from '../order.types';

export class UpdateOrderStatusDto {
  /** The status to move to. A legal value can still be refused (409) if the order's current status does not allow it. */
  @ApiProperty({ enum: ORDER_STATUSES, example: 'PREPARING' })
  @IsIn(ORDER_STATUSES)
  status!: OrderStatus;
}
