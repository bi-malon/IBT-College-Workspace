import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { formatEtb } from './format-etb';
import { MAILER, MailerService } from './mailer/mailer.interface';
import { OrderForMail, Recipient } from './notifications.types';
import { SENT_STORE, SentStore } from './sent-store';
import { TemplateService } from './template.service';

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'received',
  PREPARING: 'being prepared',
  ON_THE_WAY: 'on the way',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @Inject(MAILER) private readonly mailer: MailerService,
    @Inject(SENT_STORE) private readonly sent: SentStore,
    private readonly templates: TemplateService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Call WITHOUT await from OrdersService:  void this.notifications.orderPlaced(order, customer);
   * The returned promise never rejects, so a mail outage can never crash the process or fail an order.
   */
  orderPlaced(order: OrderForMail, customer: Recipient): Promise<void> {
    return this.deliver(`order-confirmed:${order.id}`, order, customer, () => {
      const { html, text } = this.templates.render('order-confirmed', this.context(order, customer));
      return { subject: `Your ${order.restaurantName} order is confirmed — ${formatEtb(order.totalSantim)}`, html, text };
    });
  }

  /** Key is per transition: order-status:4821:ON_THE_WAY — once per transition. */
  orderStatusChanged(order: OrderForMail, customer: Recipient, status: string): Promise<void> {
    const label = STATUS_LABEL[status] ?? status.toLowerCase().replace(/_/g, ' ');
    return this.deliver(`order-status:${order.id}:${status}`, order, customer, () => {
      const { html, text } = this.templates.render('order-status-changed', {
        ...this.context(order, customer),
        statusLabel: label,
      });
      return { subject: `Your ${order.restaurantName} order is ${label}`, html, text };
    });
  }

  private async deliver(
    key: string,
    order: OrderForMail,
    customer: Recipient,
    compose: () => { subject: string; html: string; text: string },
  ): Promise<void> {
    try {
      // The commonest email breach is a loop sending one customer's receipt to another's address.
      if (String(order.customerId) !== String(customer.id)) {
        this.logger.error(`RECIPIENT MISMATCH for ${key}: order owner ${order.customerId} != recipient ${customer.id}. Not sent.`);
        return;
      }
      if (!(await this.sent.tryClaim(key))) return; // already sent: exactly once

      try {
        await this.mailer.send({ ...compose(), to: customer.email, idempotencyKey: key });
      } catch (e) {
        await this.sent.release(key); // let a retry (Day 68 queue) try again
        throw e;
      }
    } catch (e) {
      // THE CATCH IS THE WHOLE POINT: an unhandled rejection would kill the Node process.
      // Trade-off, stated out loud: a failed send = a missing email and a log line. Day 68's queue closes this.
      this.logger.error(`notification ${key} failed`, e instanceof Error ? e.stack : String(e));
    }
  }

  private context(order: OrderForMail, customer: Recipient) {
    return {
      customer: customer.name,
      restaurantName: order.restaurantName,
      lines: order.lines,
      totalSantim: order.totalSantim,
      area: order.area,
      id: order.id,
      appUrl: this.config.get<string>('APP_URL', 'http://localhost:5173'),
    };
  }
}
