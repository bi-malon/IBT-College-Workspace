import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BrokenMailerService } from './mailer/broken-mailer.service';
import { ConsoleMailerService } from './mailer/console-mailer.service';
import { MAIL_OUT_DIR, MAILER } from './mailer/mailer.interface';
import { NotificationsService } from './notifications.service';
import { InMemorySentStore, SENT_STORE } from './sent-store';
import { TemplateService } from './template.service';

@Module({
  providers: [
    { provide: MAIL_OUT_DIR, inject: [ConfigService], useFactory: (c: ConfigService) => c.get<string>('MAIL_OUT_DIR', './tmp/mail') },
    ConsoleMailerService,
    BrokenMailerService,
    {
      // The single provider entry deciding which implementation is in use (the 4th time you've used this pattern).
      // MAILER_DRIVER = console (default) | broken.  Add 'smtp' when you write SmtpMailerService for production.
      provide: MAILER,
      inject: [ConfigService, ConsoleMailerService, BrokenMailerService],
      useFactory: (c: ConfigService, console_: ConsoleMailerService, broken: BrokenMailerService) =>
        c.get<string>('MAILER_DRIVER', 'console') === 'broken' ? broken : console_,
    },
    { provide: SENT_STORE, useClass: InMemorySentStore },
    TemplateService,
    NotificationsService,
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
