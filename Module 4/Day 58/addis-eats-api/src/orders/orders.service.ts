import { Inject, Injectable } from '@nestjs/common';
import {
  DishNotOnMenuError,
  InvalidTransitionError,
  OrderNotFoundError,
  RestaurantClosedError,
} from '../common/domain-error';
import type { Dish } from '../dishes/dish.types';
import { DishesService } from '../dishes/dishes.service';
import { RestaurantsService } from '../restaurants/restaurants.service';
import type { CreateOrderDto } from './dto/create-order.dto';
import { ORDER_REPOSITORY } from './order.repository';
import type { OrderRepository } from './order.repository';
import type { Order, OrderLine, OrderStatus } from './order.types';

// Record<OrderStatus, ...>: add a sixth status and this stops compiling until it has an entry.
const ALLOWED: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ['PREPARING', 'CANCELLED'],
  PREPARING: ['ON_THE_WAY', 'CANCELLED'],
  ON_THE_WAY: ['DELIVERED'],
  DELIVERED: [], // terminal
  CANCELLED: [], // terminal
};

@Injectable()
export class OrdersService {
  constructor(
    @Inject(ORDER_REPOSITORY) private readonly repo: OrderRepository,
    private readonly restaurants: RestaurantsService,
    private readonly dishes: DishesService,
  ) {}

  findAll(): Order[] {
    return this.repo.all();
  }

  findOne(id: number): Order {
    const hit = this.repo.byId(id);
    if (!hit) throw new OrderNotFoundError(id);
    return hit;
  }

  create(dto: CreateOrderDto): Order {
    // 1 - existence first: cheapest, and 404 outranks everything
    const restaurant = this.restaurants.findOne(dto.restaurantId);
    // 2 - state of the things you found
    if (!restaurant.isOpen) throw new RestaurantClosedError(restaurant.id);
    // 3 - relationships between them
    const dishes = this.dishes.findByIds(dto.lines.map((l) => l.dishId));
    if (dishes.some((d) => d.restaurantId !== restaurant.id)) {
      throw new DishNotOnMenuError(restaurant.id);
    }
    // 4 - only now compute and write. The total is never taken from the client.
    const totalSantim = this.priceOrder(dishes, dto.lines);
    return this.repo.save({
      id: Math.max(0, ...this.repo.all().map((o) => o.id)) + 1,
      customer: dto.customer,
      phone: dto.phone,
      restaurantId: dto.restaurantId,
      area: dto.area,
      lines: dto.lines.map((l) => ({ dishId: l.dishId, quantity: l.quantity })),
      isScheduled: dto.isScheduled ?? false,
      scheduledFor:
        dto.isScheduled && dto.scheduledFor
          ? dto.scheduledFor.toISOString()
          : null,
      totalSantim,
      status: 'PENDING',
    });
  }

  updateStatus(id: number, next: OrderStatus): Order {
    const order = this.findOne(id); // throws 404
    if (!ALLOWED[order.status].includes(next)) {
      throw new InvalidTransitionError(order.status, next); // 409
    }
    return this.repo.save({ ...order, status: next });
  }

  private priceOrder(dishes: Dish[], lines: OrderLine[]): number {
    const price = new Map(dishes.map((d) => [d.id, d.priceSantim]));
    return lines.reduce(
      (sum, l) => sum + (price.get(l.dishId) ?? 0) * l.quantity,
      0,
    );
  }
}
