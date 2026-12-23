import { ApiProperty } from '@nestjs/swagger';

/** The one error shape every failure uses, at every status. */
export class ErrorBodyDto {
  /** The HTTP status, repeated in the body. @example 404 */
  statusCode!: number;

  @ApiProperty({
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    description:
      'A sentence for a person, or a list of sentences for validation failures (for example "lines.0.dishId must be a positive number").',
    example: 'Restaurant 99 not found',
  })
  message!: string | string[];

  /** The URL that was requested. @example "/api/restaurants/99" */
  path!: string;

  /** When the error was produced (ISO 8601, UTC). @example "2026-12-12T08:30:00.000Z" */
  timestamp!: string;

  /** Echo of your x-request-id header, or one the server generated. Quote it when reporting a problem. @example "9b2f3c1e-6a53-4d1c-8d8e-2f6f5d7c1a10" */
  requestId!: string | null;
}
