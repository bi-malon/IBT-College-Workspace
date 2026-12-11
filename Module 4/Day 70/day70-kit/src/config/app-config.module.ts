import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { envValidationSchema } from './env.validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
      validationOptions: { abortEarly: false },
    }),
  ],
})
export class AppConfigModule {}

// Usage anywhere else (never process.env):
//   constructor(private readonly config: ConfigService) {}
//   const origin = this.config.getOrThrow<string>('WEB_ORIGIN');
