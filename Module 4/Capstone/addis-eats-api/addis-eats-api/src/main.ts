import { writeFileSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { buildDocument, mountDocs } from './docs/setup-docs';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger)); // replaces the default implementation; every call site is unchanged
  configureApp(app);

  const production = process.env.NODE_ENV === 'production';
  if (process.env.EXPORT_OPENAPI || !production) {
    const document = buildDocument(app);
    if (process.env.EXPORT_OPENAPI) {
      writeFileSync('openapi.json', JSON.stringify(document, null, 2) + '\n');
      await app.close();
      return;
    }
    mountDocs(app, document); // never in production
  }

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
