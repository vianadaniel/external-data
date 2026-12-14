import { Injectable } from '@nestjs/common';
import {
  LogRestritivoCredential,
  LogRestritivoDocument,
  LogRestritivoEvent,
  LogRestritivoLevel,
} from './schemas/log_restritivo.schema';

export interface CreateLogRestritivoInput {
  level?: LogRestritivoLevel;
  event: LogRestritivoEvent;
  message: string;
  documentoConsumidor?: string;
  tipoConsumidor?: string;
  codigoProduto?: string;
  credential?: LogRestritivoCredential;
  username?: string;
  httpStatus?: number;
  codigoRetorno?: string;
  reason?: string;
  durationMs?: number;
  durationSec?: number;
  request?: Record<string, any>;
  response?: Record<string, any>;
  error?: Error | any;
  meta?: Record<string, any>;
}

@Injectable()
export class LogRestritivoService {
  async create(
    _input: CreateLogRestritivoInput,
  ): Promise<LogRestritivoDocument> {
    return null;
  }

  /** Fire-and-forget: nunca quebra o fluxo da consulta SPC. */
  persist(input: CreateLogRestritivoInput): void {
    void this.create(input).catch((err) => {
      console.error('Erro ao gravar log_restritivo:', err?.message ?? err);
    });
  }

  async findAll(
    _filters?: {
      level?: LogRestritivoLevel;
      event?: LogRestritivoEvent;
      documentoConsumidor?: string;
      codigoRetorno?: string;
      credential?: LogRestritivoCredential;
      startDate?: Date;
      endDate?: Date;
    },
    _limit: number = 100,
    _skip: number = 0,
  ): Promise<LogRestritivoDocument[]> {
    return [];
  }
}
