import { Injectable, Logger } from '@nestjs/common';
import { mkdir, writeFile } from 'node:fs/promises';

export const MAILER = 'MAILER';

export interface SendMailInput {
  to: string;
  subject: string;
  html: string;
  text: string; // never optional
  idempotencyKey?: string;
}

/** A mailer sends mail. It does not know what an order is. */
export interface MailerService {
  send(input: SendMailInput): Promise<void>;
}

/** abebe@example.et -> abe***@example.et */
export const mask = (email: string): string => {
  const [local = '', domain = ''] = email.split('@');
  return `${local.slice(0, 3)}***@${domain}`;
};

/** Development mailer: logs a masked line and writes the HTML so you can open it in a browser. */
@Injectable()
export class ConsoleMailerService implements MailerService {
  private readonly logger = new Logger('Mail');

  async send(input: SendMailInput): Promise<void> {
    this.logger.log(`to=${mask(input.to)} subject="${input.subject}"`);
    await mkdir('./tmp/mail', { recursive: true });
    await writeFile(`./tmp/mail/${Date.now()}.html`, input.html);
  }
}
