import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { createHash, timingSafeEqual } from 'crypto';
import { Request } from 'express';
import * as Sentry from '@sentry/nestjs';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  private readonly logger = new Logger(ApiKeyGuard.name);

  canActivate(context: ExecutionContext): boolean {
    const expected = process.env.SECRET_KEY ?? '';
    const request = context.switchToHttp().getRequest<Request>();

    if (!expected) {
      this.logger.error('SECRET_KEY is not set');
      throw new UnauthorizedException();
    }

    const provided = request.headers['x-api-key'];
    const path = request.path || request.url;
    if (typeof provided !== 'string') {
      this.logger.warn(`Missing x-api-key ${request.method} ${path}`);
      throw new UnauthorizedException();
    }

    if (!this.matches(provided, expected)) {
      this.logger.warn(`Invalid x-api-key ${request.method} ${path}`);
      this.reportInvalidKey(request.method, path);
      throw new UnauthorizedException();
    }

    return true;
  }

  private reportInvalidKey(method: string, path: string): void {
    try {
      Sentry.captureMessage('Invalid x-api-key', {
        level: 'warning',
        tags: { method, path },
        fingerprint: ['invalid-x-api-key'],
      });
    } catch (error) {
      this.logger.error('Failed to report invalid x-api-key', error);
    }
  }

  private matches(provided: string, expected: string): boolean {
    const providedHash = createHash('sha256').update(provided).digest();
    const expectedHash = createHash('sha256').update(expected).digest();
    return timingSafeEqual(providedHash, expectedHash);
  }
}
