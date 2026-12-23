/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
import { INestApplication, Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { configureApp } from './../src/app.setup';
import { RestaurantsService } from './../src/restaurants/restaurants.service';

const order = (over: Record<string, unknown> = {}) => ({
  customer: 'Abebe',
  phone: '0912345678',
  restaurantId: 1,
  area: 'Bole',
  lines: [{ dishId: 1, quantity: 2 }],
  ...over,
});

describe('Day 58: validation and error handling (e2e)', () => {
  let app: INestApplication<App>;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });
  afterEach(async () => {
    jest.restoreAllMocks();
    await app.close();
  });

  it('every error body has the same five fields', async () => {
    const res = await http()
      .get('/api/restaurants/99')
      .set('x-request-id', 'r-1')
      .expect(404);
    expect(Object.keys(res.body).sort()).toEqual(
      ['message', 'path', 'requestId', 'statusCode', 'timestamp'].sort(),
    );
    expect(res.body.requestId).toBe('r-1');
    expect(res.body.path).toBe('/api/restaurants/99');
    const noId = await http().get('/api/restaurants/abc').expect(400);
    expect(typeof noId.body.requestId).toBe('string'); // generated when the caller sends none
  });

  it('names lines.0.dishId when a nested item is invalid', async () => {
    const res = await http()
      .post('/api/orders')
      .send(order({ lines: [{ quantity: 2 }] }))
      .expect(400);
    expect(res.body.message.join(' ')).toContain('lines.0.dishId');
  });

  it('rejects bad phones with one identical, actionable message', async () => {
    for (const phone of [
      '0812345678',
      '251912345678',
      '09123456789',
      '0912 345 678',
    ]) {
      const res = await http()
        .post('/api/orders')
        .send(order({ phone }))
        .expect(400);
      expect(res.body.message).toContain(
        'phone must be a TeleBirr number: 09xxxxxxxx or +2519xxxxxxxx',
      );
    }
    await http()
      .post('/api/orders')
      .send(order({ phone: '+251912345678' }))
      .expect(201);
  });

  it('prices the order on the server and refuses a client-supplied total', async () => {
    await http()
      .post('/api/orders')
      .send(order({ totalSantim: 1 }))
      .expect(400);
    const res = await http()
      .post('/api/orders')
      .send(
        order({
          lines: [
            { dishId: 1, quantity: 2 },
            { dishId: 2, quantity: 1 },
          ],
        }),
      )
      .expect(201);
    expect(res.body.totalSantim).toBe(2 * 32000 + 18000);
    expect(res.body.status).toBe('PENDING');
  });

  it('cross-field rule: scheduledFor required, and must be in the future', async () => {
    await http()
      .post('/api/orders')
      .send(order({ isScheduled: true }))
      .expect(400);
    await http()
      .post('/api/orders')
      .send(order({ isScheduled: true, scheduledFor: '2001-01-01T00:00:00Z' }))
      .expect(400);
    const future = new Date(Date.now() + 3_600_000).toISOString();
    await http()
      .post('/api/orders')
      .send(order({ isScheduled: true, scheduledFor: future }))
      .expect(201);
    await http()
      .post('/api/orders')
      .send(order({ isScheduled: false }))
      .expect(201);
  });

  it('guards run in order: existence 404, state 409, relationship 422', async () => {
    // restaurant 99 AND a bad dish: restaurant is reported first
    await http()
      .post('/api/orders')
      .send(order({ restaurantId: 99, lines: [{ dishId: 999, quantity: 1 }] }))
      .expect(404);
    await http()
      .post('/api/orders')
      .send(order({ restaurantId: 3, lines: [{ dishId: 5, quantity: 1 }] }))
      .expect(409);
    await http()
      .post('/api/orders')
      .send(order({ lines: [{ dishId: 3, quantity: 1 }] }))
      .expect(422);
  });

  it('status machine answers 409 for illegal moves and walks the legal path', async () => {
    const { body } = await http().post('/api/orders').send(order()).expect(201);
    const patch = (status: string) =>
      http().patch(`/api/orders/${body.id}/status`).send({ status });
    await patch('DELIVERED').expect(409); // PENDING -> DELIVERED skips steps
    await patch('PREPARING').expect(200);
    await patch('ON_THE_WAY').expect(200);
    await patch('DELIVERED').expect(200);
    await patch('PENDING').expect(409); // terminal
    await patch('SHIPPED').expect(400); // not in the union: the client can fix this
    await http()
      .patch('/api/orders/999/status')
      .send({ status: 'PREPARING' })
      .expect(404);
  });

  it('a forced TypeError is a generic 500: detail in the log only, no stack', async () => {
    const secret = 'secret /srv/app/db.ts password=hunter2';
    jest
      .spyOn(RestaurantsService.prototype, 'findAll')
      .mockImplementation(() => {
        throw new TypeError(secret);
      });
    const logged = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    const res = await http().get('/api/restaurants').expect(500);
    expect(res.body.message).toBe('Internal server error');
    expect(JSON.stringify(res.body)).not.toContain('hunter2');
    expect(JSON.stringify(res.body)).not.toMatch(/stack|node_modules| at /);
    expect(logged).toHaveBeenCalled();
    expect(String((logged.mock.calls[0] as unknown[])[0])).toContain('hunter2');
  });

  it('dish price: whole santim, 1..10,000,000', async () => {
    const dish = (priceSantim: unknown) => ({
      restaurantId: 1,
      name: 'Test dish',
      priceSantim,
    });
    await http().post('/api/dishes').send(dish(999_999_999)).expect(400);
    await http().post('/api/dishes').send(dish(10_000_001)).expect(400);
    await http().post('/api/dishes').send(dish(240.5)).expect(400);
    await http().post('/api/dishes').send(dish(0)).expect(400);
    await http().post('/api/dishes').send(dish(10_000_000)).expect(201);
  });
});
