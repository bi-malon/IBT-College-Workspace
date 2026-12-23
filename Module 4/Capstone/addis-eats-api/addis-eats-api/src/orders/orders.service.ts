import { Inject, Injectable } from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import {
  DishNotOnMenuError,
  InvalidTransitionError,
  OrderNotFoundError,
  RestaurantClosedError,
} from '../common/domain-error';
import type { Dish } from '../dishes/dish.types';
import { DishesService } from '../dishes/dishes.service';
import { NotificationsService } from '../notifications/notifications.service';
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
    @InjectPinoLogger(OrdersService.name) private readonly logger: PinoLogger,
    @Inject(ORDER_REPOSITORY) private readonly repo: OrderRepository,
    private readonly restaurants: RestaurantsService,
    private readonly dishes: DishesService,
    private readonly notifications: NotificationsService,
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
    const saved = this.repo.save({
      id: Math.max(0, ...this.repo.all().map((o) => o.id)) + 1,
      customer: dto.customer,
      phone: dto.phone,
      email: dto.email,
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
    // info: a notable thing happened normally. Fields, not interpolation; never the phone.
    this.logger.info(
      {
        orderId: saved.id,
        restaurantId: saved.restaurantId,
        area: saved.area,
        lineCount: saved.lines.length,
        totalSantim: saved.totalSantim,
      },
      'order created',
    );
    // The controller never mentions mail; the address is the one on the order.
    this.notifications.orderPlaced(saved, {
      restaurantName: restaurant.name,
      lines: dto.lines.map((l) => {
        const d = dishes.find((x) => x.id === l.dishId) as Dish;
        return {
          name: d.name,
          quantity: l.quantity,
          priceSantim: d.priceSantim,
        };
      }),
    });
    return saved;
  }

  updateStatus(id: number, next: OrderStatus): Order {
    const order = this.findOne(id); // throws 404
    if (!ALLOWED[order.status].includes(next)) {
      // warn: odd but handled. Nobody acts tonight, but a client that keeps doing this is worth a look this week.
      this.logger.warn(
        { orderId: id, from: order.status, to: next },
        'illegal status transition refused',
      );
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
