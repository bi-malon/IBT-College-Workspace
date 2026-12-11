import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AllExceptionsFilter } from './common/all-exceptions.filter';

/**
 * Everything main.ts configures on the app, in one place, so the e2e tests
 * boot the application exactly the way production does.
 */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip fields the DTO does not declare
      forbidNonWhitelisted: true, // ...and answer 400 instead of silently dropping them
      transform: true, // turn "1" into 1 for @Type(() => Number) query fields
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
}
