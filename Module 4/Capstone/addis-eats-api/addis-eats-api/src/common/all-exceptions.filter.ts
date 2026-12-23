import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { DomainError, DomainErrorKind } from './domain-error';

const STATUS_BY_KIND: Record<DomainErrorKind, number> = {
  not_found: 404,
  conflict: 409,
  invalid_reference: 422,
};

/** Every error body carries exactly these five fields. */
export interface ErrorBody {
  statusCode: number;
  message: unknown;
  path: string;
  timestamp: string;
  requestId: string | null;
}

@Catch() // no argument = everything
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();
    const { status, message } = this.translate(exception);

    if (status >= 500)
      this.logger.error(exception); // log ours only
    else this.logger.debug(`${status} ${req.method} ${req.url}`);

    // req.id is set by the logger (caller's x-request-id, or a generated one).
    const id = (req as Request & { id?: string | number }).id;
    const requestId = id !== undefined ? String(id) : null;
    const body: ErrorBody = {
      statusCode: status,
      message,
      path: req.url,
      timestamp: new Date().toISOString(),
      requestId,
    };
    res.status(status).json(body);
  }

  private translate(e: unknown): { status: number; message: unknown } {
    if (e instanceof HttpException) {
      // Nest's own: ValidationPipe, ParseIntPipe, malformed JSON, unknown route
      const body = e.getResponse();
      const message =
        typeof body === 'object' && body !== null && 'message' in body
          ? body.message
          : e.message;
      return { status: e.getStatus(), message };
    }
    if (e instanceof DomainError) {
      return { status: STATUS_BY_KIND[e.kind], message: e.message };
    }
    // Security control: never pass an unrecognised error's message to the client.
    return { status: 500, message: 'Internal server error' };
  }
}
