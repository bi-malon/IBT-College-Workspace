import { Inject, Injectable, Logger } from '@nestjs/common';
import { formatEtb } from '../common/format-etb';
import type { Order } from '../orders/order.types';
import { MAILER } from './mailer';
import type { MailerService } from './mailer';

export interface OrderEmailContext {
  restaurantName: string;
  lines: { name: string; quantity: number; priceSantim: number }[];
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`); // an apostrophe must not break the markup

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger('Notifications');
  private readonly sent = new Set<string>(); // idempotency keys (Module 5/Day 68: a table or a queue)

  constructor(@Inject(MAILER) private readonly mailer: MailerService) {}

  /** Off the request path: no await, and a catch so a mail outage cannot crash the process. */
  orderPlaced(order: Order, ctx: OrderEmailContext): void {
    if (!order.email) return; // no address on the order, nothing to send
    const key = `order-confirmed:${order.id}`;
    if (this.sent.has(key)) return; // already done
    this.sent.add(key);
    void this.mailer
      .send({
        ...this.composeConfirmation(order, ctx),
        to: order.email,
        idempotencyKey: key,
      })
      .catch((e: unknown) => {
        this.sent.delete(key); // a failed send may be tried again
        this.logger.error(`confirmation failed for order ${order.id}`, e);
      });
  }

  private composeConfirmation(order: Order, ctx: OrderEmailContext) {
    const link = `${process.env.APP_URL ?? 'http://localhost:3000'}/orders/${order.id}`;
    const total = formatEtb(order.totalSantim);
    const rows = ctx.lines.map((l) => ({
      ...l,
      price: formatEtb(l.priceSantim * l.quantity),
    }));

    const html = `<h1>Your order is confirmed</h1>
<p>Selam ${esc(order.customer)},</p>
<p>${esc(ctx.restaurantName)} has your order and is preparing it now.</p>
<table role="presentation" style="font-family:Arial,sans-serif;font-size:16px">
${rows.map((r) => `<tr><td>${r.quantity} × ${esc(r.name)}</td><td align="right">${r.price}</td></tr>`).join('\n')}
<tr><td><strong>Total</strong></td><td align="right"><strong>${total}</strong></td></tr>
</table>
<p>Delivering to ${esc(order.area)}. Order #${order.id}.</p>
<a href="${link}">Track this order</a>`;

    const text = [
      'Your order is confirmed',
      `Selam ${order.customer},`,
      `${ctx.restaurantName} has your order and is preparing it now.`,
      ...rows.map((r) => `${r.quantity} x ${r.name}  ${r.price}`),
      `Total: ${total}`,
      `Delivering to ${order.area}. Order #${order.id}.`,
      `Track this order: ${link}`,
    ].join('\n');

    return {
      subject: `Your ${ctx.restaurantName} order is confirmed — ${total}`,
      html,
      text,
    };
  }
}
