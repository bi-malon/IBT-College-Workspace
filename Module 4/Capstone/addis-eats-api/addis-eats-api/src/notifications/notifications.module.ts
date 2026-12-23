import { Module } from '@nestjs/common';
import { ConsoleMailerService, MAILER } from './mailer';
import { NotificationsService } from './notifications.service';

@Module({
  providers: [
    NotificationsService,
    // Production would use SmtpMailerService here: one line decides.
    { provide: MAILER, useClass: ConsoleMailerService },
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
