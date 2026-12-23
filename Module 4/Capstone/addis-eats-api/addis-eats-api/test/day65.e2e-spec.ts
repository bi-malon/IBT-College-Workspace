/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { INestApplication, Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { configureApp } from './../src/app.setup';
import { ConsoleMailerService, MAILER } from './../src/notifications/mailer';
import { NotificationsService } from './../src/notifications/notifications.service';

const EMAIL = 'abebe.bekele@example.et';
const order = (over: Record<string, unknown> = {}) => ({
  customer: "Abebe O'Neil",
  phone: '0912345678',
  email: EMAIL,
  restaurantId: 1,
  area: 'Bole',
  lines: [{ dishId: 1, quantity: 2 }],
  ...over,
});

async function boot(mailer: { send: jest.Mock }) {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(MAILER)
    .useValue(mailer)
    .compile();
  const app: INestApplication<App> = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

describe('Day 65: order confirmation email (e2e)', () => {
  afterEach(() => jest.restoreAllMocks());

  it('sends one readable confirmation to the address on the order', async () => {
    const send = jest.fn().mockResolvedValue(undefined);
    const app = await boot({ send });
    await request(app.getHttpServer())
      .post('/api/orders')
      .send(order())
      .expect(201);

    expect(send).toHaveBeenCalledTimes(1);
    const mail = send.mock.calls[0][0];
    expect(mail.to).toBe(EMAIL);
    expect(mail.subject).toBe(
      'Your Yod Abyssinia order is confirmed — 640.00 ETB',
    );
    expect(mail.idempotencyKey).toMatch(/^order-confirmed:\d+$/);
    // html and text carry the same facts
    for (const part of [mail.html, mail.text]) {
      expect(part).toContain('Doro Wat');
      expect(part).toContain('640.00 ETB');
      expect(part).toContain('Bole');
      expect(part).toMatch(/\/orders\/\d+/);
    }
    expect(mail.html).toContain('O&#39;Neil'); // escaped, cannot break the markup
    expect(mail.html.match(/<a /g)).toHaveLength(1); // one link, back to the app
    await app.close();
  });

  it('no email on the order means nothing is sent', async () => {
    const send = jest.fn();
    const app = await boot({ send });
    await request(app.getHttpServer())
      .post('/api/orders')
      .send(order({ email: undefined }))
      .expect(201);
    expect(send).not.toHaveBeenCalled();
    await app.close();
  });

  it('a broken mailer still gives 201, with the error in the log', async () => {
    const send = jest.fn().mockRejectedValue(new Error('provider down'));
    const logged = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    const app = await boot({ send });
    await request(app.getHttpServer())
      .post('/api/orders')
      .send(order())
      .expect(201);
    await new Promise((r) => setImmediate(r));
    expect(logged).toHaveBeenCalledWith(
      expect.stringContaining('confirmation failed for order'),
      expect.any(Error),
    );
    await app.close();
  });

  it('orderPlaced twice sends once', async () => {
    const send = jest.fn().mockResolvedValue(undefined);
    const app = await boot({ send });
    const res = await request(app.getHttpServer())
      .post('/api/orders')
      .send(order())
      .expect(201);
    app
      .get(NotificationsService)
      .orderPlaced(res.body, { restaurantName: 'Yod Abyssinia', lines: [] });
    expect(send).toHaveBeenCalledTimes(1);
    await app.close();
  });

  it('the console mailer masks the address in the log and writes the html to ./tmp/mail', async () => {
    const log = jest
      .spyOn(Logger.prototype, 'log')
      .mockImplementation(() => undefined);
    await new ConsoleMailerService().send({
      to: EMAIL,
      subject: 'Hi',
      html: '<p>hello</p>',
      text: 'hello',
    });
    const line = String(log.mock.calls[0][0]);
    expect(line).toContain('abe***@example.et');
    expect(line).not.toContain(EMAIL);
    expect(existsSync('./tmp/mail')).toBe(true);
    const files = readdirSync('./tmp/mail');
    expect(
      files.some((f) =>
        readFileSync(`./tmp/mail/${f}`, 'utf8').includes('<p>hello</p>'),
      ),
    ).toBe(true);
  });
});
