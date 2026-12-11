import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { ApiFail } from '../common/api-fail.decorator';
import type { Dish } from './dish.types';
import { DishesService } from './dishes.service';
import { CreateDishDto } from './dto/create-dish.dto';
import { DishDto } from './dto/dish.dto';
import { ListDishesQuery } from './dto/list-dishes.query';

@ApiTags('dishes')
@ApiSecurity('api-key')
@ApiFail(
  401,
  'Only when the server has an API key configured: x-api-key is missing or wrong.',
)
@Controller('dishes')
export class DishesController {
  constructor(private readonly dishes: DishesService) {}

  @Get()
  @ApiOperation({
    summary: 'List dishes, optionally only those on one restaurant menu',
  })
  @ApiOkResponse({
    type: DishDto,
    isArray: true,
    description: 'Possibly empty list.',
  })
  @ApiFail(
    400,
    'restaurantId is not a whole number of at least 1, or an unknown query parameter was sent.',
  )
  findAll(@Query() query: ListDishesQuery): Dish[] {
    return this.dishes.findAll(query.restaurantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one dish by id' })
  @ApiParam({ name: 'id', example: 1, description: 'Dish id (whole number).' })
  @ApiOkResponse({ type: DishDto })
  @ApiFail(400, 'id is not a whole number.')
  @ApiFail(404, 'No dish has this id.')
  findOne(@Param('id', ParseIntPipe) id: number): Dish {
    return this.dishes.findOne(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Add a dish to a restaurant menu',
    description:
      'The server assigns the id. The price is whole santim, never birr.',
  })
  @ApiCreatedResponse({ type: DishDto })
  @ApiFail(
    400,
    'Malformed JSON, restaurantId missing or below 1, name not 2-80 characters, priceSantim not a whole number from 1 to 10,000,000, or an unknown field.',
  )
  @ApiFail(
    422,
    'The body is valid but restaurantId does not refer to an existing restaurant.',
  )
  create(@Body() dto: CreateDishDto): Dish {
    return this.dishes.create(dto);
  }
}

@ApiTags('dishes')
@ApiSecurity('api-key')
@ApiFail(
  401,
  'Only when the server has an API key configured: x-api-key is missing or wrong.',
)
@Controller('restaurants/:restaurantId/dishes')
export class RestaurantDishesController {
  constructor(private readonly dishes: DishesService) {}

  @Get()
  @ApiOperation({ summary: 'List the dishes on one restaurant menu' })
  @ApiParam({
    name: 'restaurantId',
    example: 1,
    description: 'Restaurant id (whole number).',
  })
  @ApiOkResponse({
    type: DishDto,
    isArray: true,
    description: 'Empty list if the restaurant has no dishes yet.',
  })
  @ApiFail(400, 'restaurantId is not a whole number.')
  @ApiFail(404, 'No restaurant has this id.')
  findForRestaurant(
    @Param('restaurantId', ParseIntPipe) restaurantId: number,
  ): Dish[] {
    return this.dishes.findByRestaurant(restaurantId);
  }
}
