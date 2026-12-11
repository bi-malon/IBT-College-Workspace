import { Inject, Injectable } from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import {
  DuplicateRestaurantNameError,
  RestaurantNotFoundError,
} from '../common/domain-error';
import type { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { RESTAURANT_REPOSITORY } from './restaurant.repository';
import type { RestaurantRepository } from './restaurant.repository';
import type { Area, Restaurant } from './restaurant.types';

@Injectable()
export class RestaurantsService {
  constructor(
    @InjectPinoLogger(RestaurantsService.name)
    private readonly logger: PinoLogger,
    @Inject(RESTAURANT_REPOSITORY)
    private readonly repo: RestaurantRepository,
  ) {}

  findAll(area?: Area): Restaurant[] {
    const rows = this.repo.all();
    const result = area ? rows.filter((r) => r.area === area) : rows;
    // debug: only helps while already diagnosing; off in production.
    this.logger.debug(
      { area: area ?? null, count: result.length },
      'restaurants listed',
    );
    return result;
  }

  findOpen(): Restaurant[] {
    return this.repo.all().filter((r) => r.isOpen);
  }

  findOne(id: number): Restaurant {
    const hit = this.repo.byId(id);
    if (!hit) throw new RestaurantNotFoundError(id);
    return hit;
  }

  exists(id: number): boolean {
    return this.repo.byId(id) !== undefined;
  }

  create(dto: CreateRestaurantDto): Restaurant {
    const rows = this.repo.all();
    const taken = rows.some(
      (r) => r.name.toLowerCase() === dto.name.trim().toLowerCase(),
    );
    if (taken) throw new DuplicateRestaurantNameError(dto.name);

    // Deliberately naive: fine for one process, replaced by the database in Module 5.
    const id = Math.max(0, ...rows.map((r) => r.id)) + 1;
    return this.repo.save({ ...dto, id, isOpen: dto.isOpen ?? true });
  }
}
