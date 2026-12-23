import { ApiResponse } from '@nestjs/swagger';
import { ErrorBodyDto } from './error-body.dto';

/** Documents one failure: the status, and exactly when it happens. */
export const ApiFail = (status: number, description: string) =>
  ApiResponse({ status, description, type: ErrorBodyDto });
