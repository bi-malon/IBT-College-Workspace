/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call */
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { configureApp } from './../src/app.setup';

describe('Addis Eats API (e2e)', () => {
  let app: INestApplication<App>;
  const http = () => request(app.getHttpServer());
  type Body<T> = { body: T };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('restaurants', () => {
    it('GET /api/restaurants returns a JSON array', async () => {
      const res = await http().get('/api/restaurants').expect(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });

    it('?area= returns two records for Bole and works for all four areas', async () => {
      const bole = await http().get('/api/restaurants?area=Bole').expect(200);
      expect(bole.body).toHaveLength(2);
      for (const area of ['Bole', 'Kazanchis', 'Piassa', 'Megenagna']) {
        const res = await http()
          .get(`/api/restaurants?area=${area}`)
          .expect(200);
        expect(res.body.length).toBeGreaterThan(0);
        expect(res.body.every((r: { area: string }) => r.area === area)).toBe(
          true,
        );
      }
    });

    it('?area=Adama is 400', () =>
      http().get('/api/restaurants?area=Adama').expect(400));

    it('GET /open returns only open restaurants (route order)', async () => {
      const res = await http().get('/api/restaurants/open').expect(200);
      expect(res.body.every((r: { isOpen: boolean }) => r.isOpen)).toBe(true);
    });

    it('GET /:id returns one object, 404 when absent, 400 when not a number', async () => {
      const one = await http().get('/api/restaurants/1').expect(200);
      expect(one.body).toMatchObject({ id: 1, name: 'Yod Abyssinia' });
      await http().get('/api/restaurants/99').expect(404);
      await http().get('/api/restaurants/abc').expect(400);
    });

    it('POST creates (201), rejects bad input (400) and duplicates (409)', async () => {
      const created = await http()
        .post('/api/restaurants')
        .send({ name: 'Sishu', area: 'Kazanchis' })
        .expect(201);
      expect(created.body).toMatchObject({ name: 'Sishu', isOpen: true });
      expect(typeof created.body.id).toBe('number');

      await http()
        .post('/api/restaurants')
        .send({ name: 'X', area: 'Bole' })
        .expect(400);
      await http()
        .post('/api/restaurants')
        .send({ name: 'Test', area: 'Adama' })
        .expect(400);
      await http()
        .post('/api/restaurants')
        .send({ name: 'Test', area: 'Bole', id: 99 })
        .expect(400);
      await http()
        .post('/api/restaurants')
        .set('Content-Type', 'application/json')
        .send('{"name":')
        .expect(400);
      await http()
        .post('/api/restaurants')
        .send({ name: 'sishu', area: 'Bole' })
        .expect(409);
    });
  });

  describe('dishes', () => {
    it('lists, filters by restaurant, and fetches one', async () => {
      const all = await http().get('/api/dishes').expect(200);
      expect(all.body).toHaveLength(8);
      const filtered = await http()
        .get('/api/dishes?restaurantId=1')
        .expect(200);
      expect(filtered.body).toHaveLength(2);
      await http().get('/api/dishes/1').expect(200);
      await http().get('/api/dishes/99').expect(404);
      await http().get('/api/dishes?restaurantId=abc').expect(400);
    });

    it('seeds eight dishes across the four original restaurants', async () => {
      const res = await http().get('/api/dishes').expect(200);
      const dishes = (res as Body<{ restaurantId: number }[]>).body;
      const ids = new Set(dishes.map((d) => d.restaurantId));
      expect([...ids].sort()).toEqual([1, 2, 3, 4]);
    });

    it('POST creates a dish and validates the body', async () => {
      await http()
        .post('/api/dishes')
        .send({ restaurantId: 2, name: 'Dulet', priceSantim: 22000 })
        .expect(201);
      await http()
        .post('/api/dishes')
        .send({ restaurantId: 1, name: 'Free', priceSantim: 0 })
        .expect(400);
      await http()
        .post('/api/dishes')
        .send({ restaurantId: 1, name: 'Half', priceSantim: 1.5 })
        .expect(400);
      await http()
        .post('/api/dishes')
        .send({ name: 'Orphan', priceSantim: 100 })
        .expect(400);
    });

    it('rejects a dish for a missing restaurant with 422', () =>
      http()
        .post('/api/dishes')
        .send({ restaurantId: 99, name: 'Ghost', priceSantim: 100 })
        .expect(422));

    it('stretch: GET /restaurants/:id/dishes', async () => {
      const res = await http().get('/api/restaurants/1/dishes').expect(200);
      expect(res.body).toHaveLength(2);
      await http().get('/api/restaurants/99/dishes').expect(404);
    });
  });
});
