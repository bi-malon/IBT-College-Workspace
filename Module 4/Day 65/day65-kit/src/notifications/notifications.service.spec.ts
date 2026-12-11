import { Logger } from '@nestjs/common';
import { mkdtemp, readdir, readFile } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { BrokenMailerService } from './mailer/broken-mailer.service';
import { ConsoleMailerService } from './mailer/console-mailer.service';
import { MailerService, SendMailInput } from './mailer/mailer.interface';
import { maskEmail } from './mailer/mask-email';
import { NotificationsService } from './notifications.service';
import { OrderForMail, Recipient } from './notifications.types';
import { InMemorySentStore } from './sent-store';
import { TemplateService } from './template.service';

const config = { get: (_k: string, d?: unknown) => d } as any;
const customer: Recipient = { id: 7, email: 'almaz@example.et', name: 'Almaz' };
const order: OrderForMail = {
  id: 4821, customerId: 7, restaurantName: "Yod Abyssinia & Dad's", area: 'Bole',
  lines: [{ quantity: 2, name: 'Doro Wat', priceSantim: 35000 }, { quantity: 1, name: 'Shiro', priceSantim: 18000 }],
  totalSantim: 88000,
};

function recordingMailer() {
  const sent: SendMailInput[] = [];
  const mailer: MailerService = { send: async (i) => { sent.push(i); } };
  return { sent, mailer };
}
const build = (mailer: MailerService) =>
  new NotificationsService(mailer, new InMemorySentStore(), new TemplateService(), config);

describe('NotificationsService', () => {
  beforeEach(() => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    jest.spyOn(Logger.prototype, 'log').mockImplementation();
  });
  afterEach(() => jest.restoreAllMocks());

  it('renders HTML and text carrying the same facts, with a lock-screen subject and one link', async () => {
    const { sent, mailer } = recordingMailer();
    await build(mailer).orderPlaced(order, customer);
    const [m] = sent;
    expect(m.to).toBe('almaz@example.et');
    expect(m.subject).toBe("Your Yod Abyssinia & Dad's order is confirmed — 880.00 ETB");
    for (const fact of ['Almaz', 'Doro Wat', 'Shiro', '880.00 ETB', 'Bole', '4821', '/orders/4821']) {
      expect(m.html).toContain(fact);
      expect(m.text).toContain(fact);
    }
    expect(m.html).toContain('Dad&#x27;s');   // HTML escaping stays on
    expect(m.text).toContain("Dad's");        // text is not HTML-escaped
    expect(m.html.match(/<a /g)).toHaveLength(1);
  });

  it('a broken mailer never throws, and the failure is logged', async () => {
    const svc = build(new BrokenMailerService());
    await expect(svc.orderPlaced(order, customer)).resolves.toBeUndefined();
    expect(Logger.prototype.error).toHaveBeenCalled();
  });

  it('calling orderPlaced twice sends once', async () => {
    const { sent, mailer } = recordingMailer();
    const svc = build(mailer);
    await Promise.all([svc.orderPlaced(order, customer), svc.orderPlaced(order, customer)]);
    await svc.orderPlaced(order, customer);
    expect(sent).toHaveLength(1);
    expect(sent[0].idempotencyKey).toBe('order-confirmed:4821');
  });

  it('after a failed send the key is released so a retry can succeed', async () => {
    const store = new InMemorySentStore();
    let fail = true;
    const mailer: MailerService = { send: async () => { if (fail) throw new Error('down'); } };
    const svc = new NotificationsService(mailer, store, new TemplateService(), config);
    await svc.orderPlaced(order, customer);
    fail = false;
    const spy = jest.spyOn(mailer, 'send');
    await svc.orderPlaced(order, customer);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('refuses to send when the recipient is not the order owner, and logs loudly', async () => {
    const { sent, mailer } = recordingMailer();
    await build(mailer).orderPlaced(order, { ...customer, id: 99, email: 'dawit@example.et' });
    expect(sent).toHaveLength(0);
    expect((Logger.prototype.error as jest.Mock).mock.calls[0][0]).toContain('RECIPIENT MISMATCH');
  });

  it('status-changed: once per transition, different transitions each send', async () => {
    const { sent, mailer } = recordingMailer();
    const svc = build(mailer);
    await svc.orderStatusChanged(order, customer, 'PREPARING');
    await svc.orderStatusChanged(order, customer, 'PREPARING');
    await svc.orderStatusChanged(order, customer, 'ON_THE_WAY');
    expect(sent.map((m) => m.idempotencyKey)).toEqual([
      'order-status:4821:PREPARING',
      'order-status:4821:ON_THE_WAY',
    ]);
    expect(sent[1].subject).toContain('on the way');
  });
});

describe('ConsoleMailerService', () => {
  it('masks the address in logs and writes html + txt files', async () => {
    const log = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    const dir = await mkdtemp(join(tmpdir(), 'mail-'));
    await new ConsoleMailerService(dir).send({ to: 'almaz@example.et', subject: 'Hi', html: '<p>x</p>', text: 'x' });
    const logged = log.mock.calls.map((c) => String(c[0])).join('\n');
    expect(logged).toContain('alm***@example.et');
    expect(logged).not.toContain('almaz@example.et');
    const files = await readdir(dir);
    expect(files.some((f) => f.endsWith('.html'))).toBe(true);
    expect(await readFile(join(dir, files.find((f) => f.endsWith('.txt'))!), 'utf8')).toBe('x');
    log.mockRestore();
  });
  it('maskEmail', () => {
    expect(maskEmail('almaz@example.et')).toBe('alm***@example.et');
    expect(maskEmail('yo@example.et')).toBe('y***@example.et');
  });
});
