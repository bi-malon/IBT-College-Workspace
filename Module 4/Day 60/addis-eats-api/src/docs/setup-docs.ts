import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';

export function buildDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Addis Eats API')
    .setDescription(
      'Food delivery for Addis Ababa. Money is in santim (24000 = 240.00 ETB), never birr; ' +
        'phone numbers are TeleBirr format (09xxxxxxxx or +2519xxxxxxxx). ' +
        'Every error has the same five fields: statusCode, message, path, timestamp, requestId.',
    )
    .setVersion('1.0')
    .addTag('restaurants', 'Kitchens that take orders')
    .addTag('dishes', 'Items on a restaurant menu')
    .addTag('orders', 'A basket and its state')
    .addApiKey({ type: 'apiKey', name: 'x-api-key', in: 'header' }, 'api-key')
    .build();
  return SwaggerModule.createDocument(app, config);
}

/** Only called outside production: /docs lists every endpoint, field and rule. */
export function mountDocs(
  app: INestApplication,
  document: OpenAPIObject,
): void {
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });
}
