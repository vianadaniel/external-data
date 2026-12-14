import { Injectable } from '@nestjs/common';
import { LogDocument, LogLevel } from './schemas/logs.schema';

@Injectable()
export class LogsService {
  async createLog(
    _level: LogLevel,
    _service: string,
    _message: string,
    _options?: {
      endpoint?: string;
      data?: any;
      error?: Error | any;
      request?: any;
      response?: any;
      duration?: number;
      userId?: string;
      clientId?: string;
      company_id?: string;
      user_id?: string;
      node_env?: string;
    },
  ): Promise<LogDocument> {
    return null;
  }

  async info(
    service: string,
    message: string,
    options?: {
      endpoint?: string;
      data?: any;
      request?: any;
      response?: any;
      duration?: number;
      userId?: string;
      clientId?: string;
      company_id?: string;
      user_id?: string;
      node_env?: string;
    },
  ): Promise<LogDocument> {
    return this.createLog(LogLevel.INFO, service, message, options);
  }

  async error(
    service: string,
    message: string,
    error?: Error | any,
    options?: {
      endpoint?: string;
      data?: any;
      request?: any;
      response?: any;
      duration?: number;
      userId?: string;
      clientId?: string;
      company_id?: string;
      user_id?: string;
      node_env?: string;
    },
  ): Promise<LogDocument> {
    return this.createLog(LogLevel.ERROR, service, message, {
      ...options,
      error,
    });
  }

  async warn(
    service: string,
    message: string,
    options?: {
      endpoint?: string;
      data?: any;
      request?: any;
      response?: any;
      duration?: number;
      userId?: string;
      clientId?: string;
      company_id?: string;
      user_id?: string;
      node_env?: string;
    },
  ): Promise<LogDocument> {
    return this.createLog(LogLevel.WARN, service, message, options);
  }

  async debug(
    service: string,
    message: string,
    options?: {
      endpoint?: string;
      data?: any;
      request?: any;
      response?: any;
      duration?: number;
      userId?: string;
      clientId?: string;
      company_id?: string;
      user_id?: string;
      node_env?: string;
    },
  ): Promise<LogDocument> {
    return this.createLog(LogLevel.DEBUG, service, message, options);
  }

  async findAll(
    _filters?: {
      service?: string;
      level?: LogLevel;
      endpoint?: string;
      startDate?: Date;
      endDate?: Date;
    },
    _limit: number = 100,
    _skip: number = 0,
  ): Promise<LogDocument[]> {
    return [];
  }

  async count(_filters?: {
    service?: string;
    level?: LogLevel;
    endpoint?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<number> {
    return 0;
  }
}
