import { timingSafeEqual } from 'node:crypto';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';

/**
 * Stand-in for authentication until Week 12 (JWT).
 * If API_KEY is set in the environment every request must send a matching x-api-key header.
 * If it is not set the guard is open, which keeps local development and the tests simple.
 */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const expected = process.env.API_KEY;
    if (!expected) return true;
    const sent = context.switchToHttp().getRequest<Request>().headers[
      'x-api-key'
    ];
    const a = Buffer.from(typeof sent === 'string' ? sent : '');
    const b = Buffer.from(expected);
    if (a.length === b.length && timingSafeEqual(a, b)) return true;
    throw new UnauthorizedException('A valid x-api-key header is required');
  }
}
