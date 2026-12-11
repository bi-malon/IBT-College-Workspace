import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import type { Dish } from './dish.types';
import { DishesService } from './dishes.service';
import { CreateDishDto } from './dto/create-dish.dto';
import { ListDishesQuery } from './dto/list-dishes.query';

@Controller('dishes')
export class DishesController {
  constructor(private readonly dishes: DishesService) {}

  @Get()
  findAll(@Query() query: ListDishesQuery): Dish[] {
    return this.dishes.findAll(query.restaurantId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Dish {
    return this.dishes.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateDishDto): Dish {
    return this.dishes.create(dto);
  }
}

/** Stretch goal: GET /api/restaurants/:id/dishes */
@Controller('restaurants/:restaurantId/dishes')
export class RestaurantDishesController {
  constructor(private readonly dishes: DishesService) {}

  @Get()
  findForRestaurant(
    @Param('restaurantId', ParseIntPipe) restaurantId: number,
  ): Dish[] {
    return this.dishes.findByRestaurant(restaurantId);
  }
}
