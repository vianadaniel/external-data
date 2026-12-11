import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { AxiosResponse } from 'axios';
import { configDotenv } from 'dotenv';
import { firstValueFrom } from 'rxjs';

configDotenv.apply(process.env);

@Injectable()
export class InfoSimplesDataService {
  private readonly timeout = 600000; // 10 minutos

  constructor(private readonly httpService: HttpService) {}

  /** login_cpf/login_senha são o Gov.br; não enviamos mais para a InfoSimples. */
  private stripGovBrLogin(identifier: string): string {
    const queryIndex = identifier.indexOf('?');
    if (queryIndex === -1) return identifier;

    const path = identifier.slice(0, queryIndex);
    const params = new URLSearchParams(identifier.slice(queryIndex + 1));
    for (const key of [...params.keys()]) {
      const normalized = key.trim().toLowerCase();
      if (normalized === 'login_cpf' || normalized === 'login_senha') {
        params.delete(key);
      }
    }
    const qs = params.toString();
    return qs ? `${path}?${qs}` : path;
  }

  async getExternalData(identifier: string): Promise<any> {
    const cleanIdentifier = this.stripGovBrLogin(identifier);
    try {
      // Construir a URL com o identifier e token
      // Verificar se o identifier já contém query parameters
      const separator = cleanIdentifier.includes('?') ? '&' : '?';
      const url = `https://api.infosimples.com/api/v2/consultas/${cleanIdentifier}${separator}token=${process.env.TOKEN_INFO_SIMPLES || ''}`;
      // console.log('[InfoSimples Service] URL:', url);
      // console.log('[InfoSimples Service] Identifier:', identifier);
      const response: AxiosResponse = await firstValueFrom(
        this.httpService.get(url, {
          timeout: this.timeout,
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'Report/1.0',
          },
        }),
      );

      // Validação da resposta
      if (!response || !response.data) {
        return 'error';
      }

      return response.data;
    } catch (error: any) {
      // Tratar erros HTTP (404, 500, etc.)
      if (error.response) {
        console.error(
          `[InfoSimples] Error ${error.response.status}: ${error.response.statusText} for identifier: ${cleanIdentifier}`,
        );
        // Retornar null em caso de erro para que o código possa tratar
        return 'error';
      }
      // Erro de rede ou outros erros
      console.error(
        `[InfoSimples] Network error for identifier: ${cleanIdentifier}`,
        error.message,
      );
      return 'error';
    }
  }
}
