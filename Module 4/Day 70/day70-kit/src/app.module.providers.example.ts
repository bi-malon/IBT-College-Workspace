// Paste this providers block into app.module.ts. Order matters: guards run in declaration order.
// Adjust import paths/class names to your repo.
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
// import { JwtAuthGuard } from './auth/jwt-auth.guard';
// import { RolesGuard } from './auth/roles.guard';
// import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
// import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor';
// import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

export const globalProviders = [
  { provide: APP_GUARD, useClass: ThrottlerGuard },        // 1 refuse a flood BEFORE verifying tokens
  // { provide: APP_GUARD, useClass: JwtAuthGuard },       // 2 who is calling
  // { provide: APP_GUARD, useClass: RolesGuard },         // 3 may they
  // { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  // { provide: APP_INTERCEPTOR, useClass: TimeoutInterceptor },
  // { provide: APP_FILTER, useClass: AllExceptionsFilter },
  {
    provide: APP_PIPE,
    useValue: new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  },
];
// In AppModule:  providers: [...globalProviders],
// app.module.ts should contain NO feature logic — only imports and this block.
