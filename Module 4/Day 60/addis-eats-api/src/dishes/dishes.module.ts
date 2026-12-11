import { Module } from '@nestjs/common';
import { RestaurantsModule } from '../restaurants/restaurants.module';
import { DISH_REPOSITORY, InMemoryDishRepository } from './dish.repository';
import {
  DishesController,
  RestaurantDishesController,
} from './dishes.controller';
import { DishesService } from './dishes.service';

@Module({
  imports: [RestaurantsModule],
  controllers: [DishesController, RestaurantDishesController],
  providers: [
    DishesService,
    { provide: DISH_REPOSITORY, useClass: InMemoryDishRepository },
  ],
  exports: [DishesService],
})
export class DishesModule {}
