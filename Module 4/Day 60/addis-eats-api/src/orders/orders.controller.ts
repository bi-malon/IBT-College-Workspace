import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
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
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderDto } from './dto/order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import type { Order } from './order.types';
import { OrdersService } from './orders.service';

@ApiTags('orders')
@ApiSecurity('api-key')
@ApiFail(
  401,
  'Only when the server has an API key configured: x-api-key is missing or wrong.',
)
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  @ApiOperation({ summary: 'List every order, oldest first' })
  @ApiOkResponse({
    type: OrderDto,
    isArray: true,
    description: 'Empty until the first order is placed.',
  })
  findAll(): Order[] {
    return this.orders.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one order by id' })
  @ApiParam({ name: 'id', example: 1, description: 'Order id (whole number).' })
  @ApiOkResponse({ type: OrderDto })
  @ApiFail(400, 'id is not a whole number.')
  @ApiFail(404, 'No order has this id.')
  findOne(@Param('id', ParseIntPipe) id: number): Order {
    return this.orders.findOne(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Place an order',
    description:
      'The total is computed by the server from the dish prices (in santim). Do not send totalSantim: it is rejected. ' +
      'Checks run in a fixed order: restaurant exists, restaurant is open, then the dishes.',
  })
  @ApiCreatedResponse({
    type: OrderDto,
    description: 'Created with status PENDING.',
  })
  @ApiFail(
    400,
    'Malformed JSON; phone is not a TeleBirr number; lines empty, a line without dishId or with quantity outside 1-20, or the same dish twice; isScheduled is true without a future scheduledFor; or an unknown field (including totalSantim).',
  )
  @ApiFail(
    404,
    'The restaurant does not exist, or one of the dishes does not exist.',
  )
  @ApiFail(409, 'The restaurant exists but is closed and is not taking orders.')
  @ApiFail(
    422,
    'A dish exists but is not on the menu of the restaurant being ordered from.',
  )
  create(@Body() dto: CreateOrderDto): Order {
    return this.orders.create(dto);
  }

  @Patch(':id/status')
  @ApiOperation({
    summary: 'Move an order to its next status',
    description:
      'Legal moves: PENDING to PREPARING or CANCELLED; PREPARING to ON_THE_WAY or CANCELLED; ON_THE_WAY to DELIVERED. DELIVERED and CANCELLED are final.',
  })
  @ApiParam({ name: 'id', example: 1, description: 'Order id (whole number).' })
  @ApiOkResponse({
    type: OrderDto,
    description: 'The order with its new status.',
  })
  @ApiFail(
    400,
    'id is not a whole number, or status is not one of the five values.',
  )
  @ApiFail(404, 'No order has this id.')
  @ApiFail(
    409,
    'The status is a real value but the order cannot move there from its current status (for example DELIVERED to PENDING). Re-read the order instead of retrying.',
  )
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateOrderStatusDto,
  ): Order {
    return this.orders.updateStatus(id, dto.status);
  }
}
