import { Injectable } from '@nestjs/common';
import { MailerService, SendMailInput } from './mailer.interface';

// For the demonstration: MAILER_DRIVER=broken, place an order, watch 201 + an error in the log.
@Injectable()
export class BrokenMailerService implements MailerService {
  async send(_input: SendMailInput): Promise<void> {
    throw new Error('Mail provider is down (deliberately broken mailer)');
  }
}
