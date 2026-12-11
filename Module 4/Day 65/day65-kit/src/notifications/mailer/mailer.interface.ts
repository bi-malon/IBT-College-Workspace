export interface SendMailInput {
  to: string;
  subject: string;
  html: string;
  text: string;            // never optional: spam filters, watches, screen readers, feature phones
  idempotencyKey?: string;
}

// One method on purpose. A mailer sends mail; it does not know what an order is.
export interface MailerService {
  send(input: SendMailInput): Promise<void>;
}

export const MAILER = Symbol('MAILER');
export const MAIL_OUT_DIR = Symbol('MAIL_OUT_DIR');
