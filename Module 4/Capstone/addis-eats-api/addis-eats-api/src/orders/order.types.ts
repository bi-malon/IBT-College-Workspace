import type { Area } from '../restaurants/restaurant.types';

export const ORDER_STATUSES = [
  'PENDING',
  'PREPARING',
  'ON_THE_WAY',
  'DELIVERED',
  'CANCELLED',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderLine {
  dishId: number;
  quantity: number;
}

export interface Order {
  readonly id: number;
  customer: string;
  phone: string;
  email?: string; // optional: many customers are reached by SMS, not email
  restaurantId: number;
  area: Area;
  lines: OrderLine[];
  isScheduled: boolean;
  scheduledFor: string | null;
  status: OrderStatus;
  totalSantim: number;
}
