import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { mkdir, writeFile } from 'fs/promises';
import { randomUUID } from 'crypto';
import { join } from 'path';
import { MAIL_OUT_DIR, MailerService, SendMailInput } from './mailer.interface';
import { maskEmail } from './mask-email';

@Injectable()
export class ConsoleMailerService implements MailerService {
  private readonly logger = new Logger('Mail');

  constructor(@Optional() @Inject(MAIL_OUT_DIR) private readonly outDir: string = './tmp/mail') {}

  async send(input: SendMailInput): Promise<void> {
    this.logger.log(`to=${maskEmail(input.to)} subject="${input.subject}"`);
    await mkdir(this.outDir, { recursive: true });
    const stamp = `${Date.now()}-${randomUUID().slice(0, 8)}`;
    await writeFile(join(this.outDir, `${stamp}.html`), input.html); // open in a browser = what the customer sees
    await writeFile(join(this.outDir, `${stamp}.txt`), input.text);  // and the text version
  }
}
