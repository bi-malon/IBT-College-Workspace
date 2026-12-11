import { Injectable } from '@nestjs/common';
import type { Order } from './order.types';

export const ORDER_REPOSITORY = 'ORDER_REPOSITORY';

export interface OrderRepository {
  all(): Order[];
  byId(id: number): Order | undefined;
  save(o: Order): Order;
}

@Injectable()
export class InMemoryOrderRepository implements OrderRepository {
  private readonly rows = new Map<number, Order>();

  all(): Order[] {
    return [...this.rows.values()];
  }

  byId(id: number): Order | undefined {
    return this.rows.get(id);
  }

  save(o: Order): Order {
    this.rows.set(o.id, o);
    return o;
  }
}
