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
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { ListRestaurantsQuery } from './dto/list-restaurants.query';
import { RestaurantDto } from './dto/restaurant.dto';
import type { Restaurant } from './restaurant.types';
import { RestaurantsService } from './restaurants.service';

@ApiTags('restaurants')
@ApiSecurity('api-key')
@ApiFail(
  401,
  'Only when the server has an API key configured: x-api-key is missing or wrong.',
)
@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurants: RestaurantsService) {}

  @Get()
  @ApiOperation({
    summary: 'List restaurants, optionally only those in one delivery area',
    description:
      'Closed restaurants are included; check isOpen before offering one to a customer.',
  })
  @ApiOkResponse({
    type: RestaurantDto,
    isArray: true,
    description: 'Possibly empty list.',
  })
  @ApiFail(
    400,
    'area is not Bole, Kazanchis, Piassa or Megenagna, or an unknown query parameter was sent.',
  )
  findAll(@Query() query: ListRestaurantsQuery): Restaurant[] {
    return this.restaurants.findAll(query.area);
  }

  // Static route: must be declared ABOVE @Get(':id') or ':id' swallows "open".
  @Get('open')
  @ApiOperation({
    summary: 'List only the restaurants that are open right now',
  })
  @ApiOkResponse({ type: RestaurantDto, isArray: true })
  findOpen(): Restaurant[] {
    return this.restaurants.findOpen();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one restaurant by id' })
  @ApiParam({
    name: 'id',
    example: 1,
    description: 'Restaurant id (whole number).',
  })
  @ApiOkResponse({ type: RestaurantDto })
  @ApiFail(400, 'id is not a whole number, for example /restaurants/abc.')
  @ApiFail(404, 'No restaurant has this id.')
  findOne(@Param('id', ParseIntPipe) id: number): Restaurant {
    return this.restaurants.findOne(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Create a restaurant',
    description:
      'The server assigns the id. Sending an id, or any field not listed below, is a 400.',
  })
  @ApiCreatedResponse({
    type: RestaurantDto,
    description: 'Created. isOpen defaults to true.',
  })
  @ApiFail(
    400,
    'Malformed JSON, name not 2-80 characters, area not one of the four, isOpen not a boolean, or an unknown field.',
  )
  @ApiFail(
    409,
    'A restaurant with this name already exists (case-insensitive).',
  )
  create(@Body() dto: CreateRestaurantDto): Restaurant {
    return this.restaurants.create(dto);
  }
}
