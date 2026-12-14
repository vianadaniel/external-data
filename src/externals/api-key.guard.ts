import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { createHash, timingSafeEqual } from 'crypto';
import { Request } from 'express';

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
    if (typeof provided !== 'string' || !this.matches(provided, expected)) {
      this.logger.warn(
        `Rejected ${request.method} ${request.originalUrl || request.url}`,
      );
      throw new UnauthorizedException();
    }

    return true;
  }

  private matches(provided: string, expected: string): boolean {
    const providedHash = createHash('sha256').update(provided).digest();
    const expectedHash = createHash('sha256').update(expected).digest();
    return timingSafeEqual(providedHash, expectedHash);
  }
}
