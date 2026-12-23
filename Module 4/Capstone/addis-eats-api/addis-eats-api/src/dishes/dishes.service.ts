import { Inject, Injectable } from '@nestjs/common';
import {
  DishNotFoundError,
  UnknownRestaurantReferenceError,
} from '../common/domain-error';
import { RestaurantsService } from '../restaurants/restaurants.service';
import { DISH_REPOSITORY } from './dish.repository';
import type { DishRepository } from './dish.repository';
import type { Dish } from './dish.types';
import type { CreateDishDto } from './dto/create-dish.dto';

@Injectable()
export class DishesService {
  constructor(
    @Inject(DISH_REPOSITORY) private readonly repo: DishRepository,
    private readonly restaurants: RestaurantsService,
  ) {}

  findAll(restaurantId?: number): Dish[] {
    const rows = this.repo.all();
    return restaurantId === undefined
      ? rows
      : rows.filter((d) => d.restaurantId === restaurantId);
  }

  findOne(id: number): Dish {
    const hit = this.repo.byId(id);
    if (!hit) throw new DishNotFoundError(id);
    return hit;
  }

  /** Dishes of one restaurant; 404 if that restaurant does not exist. */
  findByRestaurant(restaurantId: number): Dish[] {
    this.restaurants.findOne(restaurantId); // throws RestaurantNotFoundError
    return this.findAll(restaurantId);
  }

  /** Every id must exist; the first missing one is a 404. */
  findByIds(ids: number[]): Dish[] {
    return ids.map((id) => this.findOne(id));
  }

  create(dto: CreateDishDto): Dish {
    if (!this.restaurants.exists(dto.restaurantId)) {
      throw new UnknownRestaurantReferenceError(dto.restaurantId);
    }
    const id = Math.max(0, ...this.repo.all().map((d) => d.id)) + 1;
    return this.repo.save({ ...dto, id });
  }
}
