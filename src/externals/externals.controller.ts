import {
  BadRequestException,
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Request } from 'express';
import { ApiKeyGuard } from './api-key.guard';
import { BigDataService } from './big_data';
import { DirectDataService } from './direct_data';
import { WindService } from './wind_data';
import { EscavadorDataService } from './escavador_data';
import { InfoSimplesDataService } from './info_simples_data';
import { BoaVistaService } from './boa_vista_data';
import { RRService } from './rr_data';

import { CheckProService } from './checkpro';
import { BndesService } from './bndes_data';
import { SPCService } from './spc_data';
import { FarmScraperService } from './farm_scraper';
import { SintegraTotalDataService } from './sintegra_total_data';
import { SicorDataService } from './sicor_data';
import { GmapsDataService, GmapsJobBody } from './gmaps_data';
import { ReportUtilsDataService } from './report_utils_data';
import { ClaudeService } from './chat_claude';
import { OpenAIService } from './chat_ia';
import { ChatPDFExtractor } from './chatpdf';
import { DdpositivoService } from './ddpositivo_data';
import { LoggingInterceptor } from './logging.interceptor';
import { LogRestritivoService } from './log_restritivo.service';

@Controller('externals')
@UseGuards(ApiKeyGuard)
@UseInterceptors(LoggingInterceptor)
export class ExternalsController {
  constructor(
    private readonly bigDataService: BigDataService,
    private readonly directDataService: DirectDataService,
    private readonly windService: WindService,
    private readonly escavadorDataService: EscavadorDataService,
    private readonly infoSimplesDataService: InfoSimplesDataService,
    private readonly boaVistaService: BoaVistaService,
    private readonly rrService: RRService,

    private readonly checkProService: CheckProService,
    private readonly bndesService: BndesService,
    private readonly spcService: SPCService,
    private readonly logRestritivoService: LogRestritivoService,
    private readonly farmScraperService: FarmScraperService,
    private readonly sintegraTotalDataService: SintegraTotalDataService,
    private readonly sicorDataService: SicorDataService,
    private readonly gmapsDataService: GmapsDataService,
    private readonly reportUtilsDataService: ReportUtilsDataService,
    private readonly claudeService: ClaudeService,
    private readonly openAIService: OpenAIService,
    private readonly chatPDFExtractor: ChatPDFExtractor,
    private readonly ddpositivoService: DdpositivoService,
  ) {}

  // ========== BigData ==========

  @Post('bigdata/data')
  async getBigDataData(
    @Body()
    body: {
      identifier: string;
      fiscal_id_number: string;
      data_set: string;
      car_number?: string;
      uf?: string;
      limit?: number;
    },
  ): Promise<any> {
    return this.bigDataService.getExternalDataBigData(
      body.identifier,
      body.fiscal_id_number,
      body.data_set,
      body.car_number,
      body.uf,
      body.limit,
    );
  }

  // ========== DirectData ==========
  @Post('directd')
  async getDirectdData(@Body() body: { identifier: string }): Promise<any> {
    return this.directDataService.getDirectdData(body.identifier);
  }

  // ========== Wind ==========
  @Post('wind/search-by-phone')
  async searchByPhone(@Body() body: { phone: string }): Promise<any> {
    return this.windService.getExternalSearchClientsByPhone(body.phone);
  }

  @Post('wind/search-by-name')
  async searchByName(@Body() body: { name: string; uf: string }): Promise<any> {
    return this.windService.getExternalSearchClientsByName(body.name, body.uf);
  }

  @Post('wind/vehicle-total')
  async getVehicleTotal(@Body() body: { plate: string }): Promise<any> {
    return this.windService.getExternalVehicleTotal(body.plate);
  }

  @Post('wind/vehicle-essential')
  async getVehicleEssential(@Body() body: { plate: string }): Promise<any> {
    return this.windService.getExternalVehicleEssential(body.plate);
  }

  @Post('wind/restritivo-simples')
  async getRestritivoSimples(
    @Body() body: { cpfcnpj: string; uf?: string },
  ): Promise<any> {
    return this.windService.getExternalRestritivoSimplesData(
      body.cpfcnpj,
      body.uf,
    );
  }

  @Post('wind/restritivo')
  async getRestritivo(@Body() body: { cpfcnpj: string }): Promise<any> {
    return this.windService.getExternalRestritivoData(body.cpfcnpj);
  }

  @Post('wind/search-cars')
  async searchCars(@Body() body: { cpfcnpj: string }): Promise<any> {
    return this.windService.getExternalSearchCars(body.cpfcnpj);
  }

  @Post('wind/bvs')
  async getBVS(@Body() body: { cpfcnpj: string; uf?: string }): Promise<any> {
    return this.windService.getExternalBVSData(body.cpfcnpj, body.uf);
  }

  @Post('wind/scr')
  async getSCR(@Body() body: { cpfcnpj: string }): Promise<any> {
    return this.windService.getExternalSCRData(body.cpfcnpj);
  }

  // ========== Escavador ==========
  @Get('escavador/:identifier')
  async getEscavadorData(
    @Param('identifier') identifier: string,
  ): Promise<any> {
    return this.escavadorDataService.getExternalData(identifier);
  }

  @Post('escavador/:identifier')
  async getEscavadorDataPost(
    @Param('identifier') identifier: string,
  ): Promise<any> {
    return this.escavadorDataService.getExternalDataPost(identifier);
  }

  // ========== InfoSimples ==========
  @Post('infosimples/*')
  async getInfoSimplesData(
    @Req() request: Request,
    @Body() body: any, // body é usado pelo interceptor e para query extras (ex.: nome_mae)
  ): Promise<any> {
    // Path sem query: /externals/infosimples/antecedentes-criminais/pf/emit
    const rawPath = (request.path || request.url.split('?')[0])
      .replace(/^\/externals\/infosimples\/?/, '')
      .replace(/^\//, '');

    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(request.query || {})) {
      if (this.isInfoSimplesGovBrLoginKey(key)) continue;
      if (Array.isArray(value)) {
        for (const item of value) {
          if (item != null && item !== '') query.append(key, String(item));
        }
      } else if (value != null && value !== '') {
        query.append(key, String(value));
      }
    }

    // Campos que o report pode mandar no body se a query da URL for truncada/perdida.
    // login_cpf/login_senha (Gov.br) não são mais encaminhados.
    const bodyQueryKeys = ['nome_mae', 'nome', 'birthdate', 'cpf', 'cnpj'];
    for (const key of bodyQueryKeys) {
      if (body?.[key] != null && body[key] !== '' && !query.has(key)) {
        query.append(key, String(body[key]));
      }
    }

    const qs = query.toString();
    const identifier = qs ? `${rawPath}?${qs}` : rawPath;
    return this.infoSimplesDataService.getExternalData(identifier);
  }

  private isInfoSimplesGovBrLoginKey(key: string): boolean {
    const normalized = key.trim().toLowerCase();
    return normalized === 'login_cpf' || normalized === 'login_senha';
  }

  // ========== BoaVista ==========
  @Post('boavista')
  async getBoaVistaData(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.boaVistaService.getExternalData(body.fiscal_number);
  }

  // ========== RR (Registro Rural) ==========
  @Post('rr/incra')
  async getRRIncra(@Body() body: { cpfcnpj: string }): Promise<any> {
    return this.rrService.getExternalDataIncra(body.cpfcnpj);
  }

  @Post('rr/car')
  async getRRCar(@Body() body: { cpfcnpj: string }): Promise<any> {
    return this.rrService.getExternalDataCar(body.cpfcnpj);
  }

  @Post('rr/saldo')
  async getRRSaldo(): Promise<any> {
    return this.rrService.getExternalDataSaldo();
  }

  // ========== CheckPro ==========
  @Post('checkpro/gravame')
  async getGravame(
    @Body() body: { placa?: string; chassi?: string },
  ): Promise<any> {
    return this.checkProService.getGravameData(body.placa, body.chassi);
  }

  @Post('checkpro/bin-nacional')
  async getBinNacional(
    @Body() body: { placa?: string; chassi?: string },
  ): Promise<any> {
    return this.checkProService.getBinNacionalData(body.placa, body.chassi);
  }

  @Post('checkpro/bin-estadual')
  async getBinEstadual(
    @Body() body: { placa?: string; chassi?: string },
  ): Promise<any> {
    return this.checkProService.getBinEstadualData(body.placa, body.chassi);
  }

  @Post('checkpro/address')
  async getAddress(@Body() body: { cpf_cnpj: string }): Promise<any> {
    return this.checkProService.getAddressData(body.cpf_cnpj);
  }

  @Post('checkpro/price')
  async getPrice(@Body() body: { placa: string }): Promise<any> {
    return this.checkProService.getPriceData(body.placa);
  }

  @Post('checkpro/leilao')
  async getLeilao(
    @Body() body: { placa?: string; chassi?: string },
  ): Promise<any> {
    return this.checkProService.getLeilaoData(body.placa, body.chassi);
  }

  @Post('checkpro/leilao-simples')
  async getLeilaoSimples(
    @Body() body: { placa?: string; chassi?: string },
  ): Promise<any> {
    return this.checkProService.getLeilaoSimplesData(body.placa, body.chassi);
  }

  @Post('checkpro/sinistro')
  async getSinistro(
    @Body() body: { placa?: string; chassi?: string },
  ): Promise<any> {
    return this.checkProService.getSinistroData(body.placa, body.chassi);
  }

  @Post('checkpro/renainf')
  async getRenainf(
    @Body() body: { placa?: string; chassi?: string },
  ): Promise<any> {
    return this.checkProService.getRenainfData(body.placa, body.chassi);
  }

  @Post('checkpro/renajud')
  async getRenajud(@Body() body: { placa: string }): Promise<any> {
    return this.checkProService.getRenajudData(body.placa);
  }

  @Post('checkpro/historico-proprietarios')
  async getHistoricoProprietarios(
    @Body() body: { placa?: string; chassi?: string },
  ): Promise<any> {
    return this.checkProService.getHistoricoProprietariosData(
      body.placa,
      body.chassi,
    );
  }

  @Post('checkpro/remarketing')
  async getRemarketing(
    @Body() body: { placa?: string; chassi?: string },
  ): Promise<any> {
    return this.checkProService.getRemarketingData(body.placa, body.chassi);
  }

  // ========== DD Positivo ==========
  @Post('ddpositivo/search')
  async ddpositivoSearch(
    @Body() body: { document: string; consultation: string },
  ): Promise<any> {
    return this.ddpositivoService.search(body.document, body.consultation);
  }

  // ========== BNDES ==========
  @Post('bndes')
  async getBndesData(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.bndesService.getExternalData(body.fiscal_number);
  }

  // ========== SPC ==========
  @Post('spc/consulta-producao')
  async consultaSPCProducao(@Body() body: any): Promise<any> {
    return this.spcService.consultaProducao(body);
  }

  @Post('spc/pessoa-juridica')
  async consultaSPCPessoaJuridica(
    @Body()
    body: {
      cnpj: string;
      codigoProduto?: string;
      insumos?: number[];
    },
  ): Promise<any> {
    return this.spcService.consultaPessoaJuridica(
      body.cnpj,
      body.codigoProduto,
      body.insumos,
    );
  }

  @Post('spc/pessoa-fisica')
  async consultaSPCPessoaFisica(
    @Body()
    body: {
      cpf: string;
      codigoProduto?: string;
      insumos?: number[];
    },
  ): Promise<any> {
    return this.spcService.consultaPessoaFisica(
      body.cpf,
      body.codigoProduto,
      body.insumos,
    );
  }

  @Get('spc/log-restritivo')
  async getSpcLogRestritivo(
    @Query('documento') documentoConsumidor?: string,
    @Query('event') event?: string,
    @Query('level') level?: string,
    @Query('limit') limit?: string,
    @Query('skip') skip?: string,
  ): Promise<any> {
    return this.logRestritivoService.findAll(
      {
        documentoConsumidor,
        event: event as any,
        level: level as any,
      },
      limit ? Number(limit) : 100,
      skip ? Number(skip) : 0,
    );
  }

  // ========== FarmScraper ==========

  @Post('farm-scraper/ccir/emitir')
  async getCcirEmission(
    @Body()
    body: {
      sncr: string;
      estado: string;
      cidade: string;
      fiscal_number: string;
    },
  ): Promise<any> {
    return this.farmScraperService.getCcirEmission(
      body.sncr,
      body.estado,
      body.cidade,
      body.fiscal_number,
    );
  }

  @Post('farm-scraper/sintegra/goias')
  async getSintegraGoias(
    @Body() body: { fiscal_number: string },
  ): Promise<any> {
    return this.farmScraperService.getSintegraGoias(body.fiscal_number);
  }

  @Post('farm-scraper/sintegra/bahia')
  async getSintegraBahia(
    @Body()
    body: {
      fiscal_number: string;
      company_id?: string;
      user_id?: string;
    },
  ): Promise<any> {
    return this.farmScraperService.getSintegraBahia(body.fiscal_number);
  }

  @Post('farm-scraper/sintegra/para')
  async getSintegraPara(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getSintegraPara(body.fiscal_number);
  }

  @Post('farm-scraper/sintegra/parana')
  async getSintegraParana(
    @Body() body: { fiscal_number: string },
  ): Promise<any> {
    return this.farmScraperService.getSintegraParana(body.fiscal_number);
  }

  @Post('farm-scraper/pgesp/consulta')
  async getPgespConsulta(
    @Body() body: { fiscal_number: string },
  ): Promise<any> {
    return this.farmScraperService.getPgespConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/sicar/consulta')
  async getSicarConsulta(@Body() body: { codigo: string }): Promise<any> {
    return this.farmScraperService.getSicarConsulta(body.codigo);
  }

  @Post('farm-scraper/fgts/consulta')
  async getFgtsConsulta(
    @Body() body: { fiscal_number: string; birthdate?: string },
  ): Promise<any> {
    return this.farmScraperService.getFgtsConsulta(
      body.fiscal_number,
      body.birthdate,
    );
  }

  @Post('farm-scraper/tjsp/consulta')
  async getTjspConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjspEsaj(body.fiscal_number);
  }

  @Post('farm-scraper/tjsp-eproc/consulta')
  async getTjspEprocConsulta(
    @Body() body: { fiscal_number: string },
  ): Promise<any> {
    return this.farmScraperService.getTjspEproc(body.fiscal_number);
  }

  @Post('farm-scraper/tjms/consulta')
  async getTjmsConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjmsConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjdft/consulta')
  async getTjdftConsulta(
    @Body() body: { fiscal_number: string },
  ): Promise<any> {
    return this.farmScraperService.getTjdftConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjgo/consulta')
  async getTjgoConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjgoConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjpr/consulta')
  async getTjprConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjprProjudi(body.fiscal_number);
  }

  @Post('farm-scraper/trt2/consulta')
  async getTrt2Consulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTrt2Consulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjsc/consulta')
  async getTjscConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjscConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjmg/consulta')
  async getTjmgConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjmgConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjma/consulta')
  async getTjmaPje(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjmaPje(body.fiscal_number);
  }

  @Post('farm-scraper/tjpa/consulta')
  async getTjpaConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjpaConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjce/consulta')
  async getTjceConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjceConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjap/consulta')
  async getTjapConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjapConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjse/consulta')
  async getTjseConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjseConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjba/consulta')
  async getTjbaConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjbaConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjrj/consulta')
  async getTjrjConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjrjConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tst/cndt/emitir')
  async getTstCndtEmitir(
    @Body() body: { fiscal_number: string },
  ): Promise<any> {
    return this.farmScraperService.getTstCndtEmitir(body.fiscal_number);
  }

  @Post('farm-scraper/tjac/consulta')
  async getTjacConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjacConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjam/consulta')
  async getTjamConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjamConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjro/consulta')
  async getTjroConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjroConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjal/consulta')
  async getTjalConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjalConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjpe/consulta')
  async getTjpeConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjpeConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/tjrr/consulta')
  async getTjrrConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.farmScraperService.getTjrrConsulta(body.fiscal_number);
  }

  @Post('farm-scraper/jurimais/consulta')
  async getJurimaisConsulta(@Body() body: { documento: string }): Promise<any> {
    return this.farmScraperService.getJurimaisConsulta(body.documento);
  }

  @Get('farm-scraper/*')
  async getFarmScraperData(@Req() request: Request): Promise<any> {
    return this.farmScraperService.proxyGet(
      this.resolveFarmScraperPath(request),
      request.query as Record<string, unknown>,
    );
  }

  @Post('farm-scraper/*')
  async postFarmScraperData(
    @Req() request: Request,
    @Body() body: Record<string, unknown>,
  ): Promise<any> {
    return this.farmScraperService.proxyPost(
      this.resolveFarmScraperPath(request),
      body,
    );
  }

  private resolveFarmScraperPath(request: Request): string {
    return (request.path || request.url.split('?')[0])
      .replace(/^\/externals\/farm-scraper\/?/, '')
      .replace(/^\//, '');
  }

  // ========== SintegraTotal ==========
  @Get('sintegra-total/health')
  async getSintegraTotalHealth(): Promise<string> {
    return this.sintegraTotalDataService.getHealth();
  }

  @Post('sintegra-total/inscricoes')
  async getInscricoesData(
    @Body() body: { cpf: string; uf: string },
  ): Promise<any> {
    return this.sintegraTotalDataService.getInscricoesData(body.cpf, body.uf);
  }

  @Post('sintegra-total/protesto')
  async getProtestoData(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.sintegraTotalDataService.getProtestoData(body.fiscal_number);
  }

  @Post('sintegra-total/tjto')
  async getTjtoData(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.sintegraTotalDataService.getTjtoData(body.fiscal_number);
  }

  @Post('sintegra-total/escavador/consulta')
  async getSintegraTotalEscavadorConsulta(
    @Body() body: { fiscal_number: string },
  ): Promise<any> {
    return this.sintegraTotalDataService.getEscavadorConsulta(
      body.fiscal_number,
    );
  }

  @Post('sintegra-total/ibama/consulta')
  async getSintegraTotalIbamaConsulta(
    @Body() body: { fiscal_number: string },
  ): Promise<any> {
    return this.sintegraTotalDataService.getIbamaData(body.fiscal_number);
  }

  @Post('sintegra-total/ibama/cnd')
  async getSintegraTotalIbamaCnd(
    @Body() body: { fiscal_number: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getIbamaCndData(fiscal_number);
  }

  @Post('sintegra-total/osint/cnpj')
  async getSintegraTotalOsintCnpj(
    @Body() body: { cnpj?: string },
  ): Promise<any> {
    const cnpj = body?.cnpj?.trim();
    if (!cnpj) {
      throw new BadRequestException({
        success: false,
        error: 'cnpj é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getOsintCnpjData(cnpj);
  }

  @Post('sintegra-total/car-gov/consulta')
  async getSintegraTotalCarGovConsulta(
    @Body() body: { codigo?: string },
  ): Promise<any> {
    const codigo = body?.codigo?.trim();
    if (!codigo) {
      throw new BadRequestException({
        success: false,
        error: 'codigo é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getCarGovConsultaData(codigo);
  }

  @Post('sintegra-total/tjrr-projudi/consulta')
  async getSintegraTotalTjrrProjudiConsulta(
    @Body() body: { fiscal_number?: string; page?: number },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getTjrrProjudiConsultaData(
      fiscal_number,
      body?.page ?? 1,
    );
  }

  @Post('sintegra-total/sefaz-mg')
  async getSintegraTotalSefazMg(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazMgData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-to')
  async getSintegraTotalSefazTo(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazToData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-mt')
  async getSintegraTotalSefazMt(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazMtData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-pr')
  async getSintegraTotalSefazPr(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazPrData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-ce')
  async getSintegraTotalSefazCe(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazCeData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-df')
  async getSintegraTotalSefazDf(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazDfData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-go')
  async getSintegraTotalSefazGo(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazGoData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-es')
  async getSintegraTotalSefazEs(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazEsData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-ma')
  async getSintegraTotalSefazMa(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazMaData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-rn')
  async getSintegraTotalSefazRn(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazRnData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-ro')
  async getSintegraTotalSefazRo(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazRoData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-rr')
  async getSintegraTotalSefazRr(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazRrData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-rj')
  async getSintegraTotalSefazRj(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazRjData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-rs')
  async getSintegraTotalSefazRs(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazRsData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-sc')
  async getSintegraTotalSefazSc(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazScData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-se')
  async getSintegraTotalSefazSe(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazSeData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-pe')
  async getSintegraTotalSefazPe(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazPeData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-pb')
  async getSintegraTotalSefazPb(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazPbData(fiscal_number);
  }

  @Post('sintegra-total/sefaz-sp')
  async getSintegraTotalSefazSp(
    @Body() body: { fiscal_number?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getSefazSpData(fiscal_number);
  }

  @Post('sintegra-total/regularidade-fiscal')
  async getSintegraTotalRegularidadeFiscal(
    @Body() body: { fiscal_number?: string; birth_date?: string },
  ): Promise<any> {
    const fiscal_number = body?.fiscal_number?.trim();
    if (!fiscal_number) {
      throw new BadRequestException({
        success: false,
        error: 'fiscal_number é obrigatório',
      });
    }
    return this.sintegraTotalDataService.getRegularidadeFiscalData(
      fiscal_number,
      body.birth_date?.trim(),
    );
  }

  @Post('sintegra-total/biografia')
  async getSintegraTotalBiografia(
    @Body()
    body: {
      nome?: string;
      ocupacao?: string;
      lugares?: string[] | string;
    },
  ): Promise<any> {
    const nome = body?.nome?.trim();
    if (!nome) {
      throw new BadRequestException({
        success: false,
        error: 'nome é obrigatório',
      });
    }
    const lugares = Array.isArray(body?.lugares)
      ? body.lugares.map((l) => l.trim()).filter(Boolean)
      : body?.lugares?.trim()
        ? [body.lugares.trim()]
        : undefined;
    return this.sintegraTotalDataService.getBiografiaData(
      nome,
      body.ocupacao?.trim(),
      lugares,
    );
  }

  @Get('sintegra-total/*')
  async getSintegraTotalProxy(@Param('0') identifier: string): Promise<any> {
    const path = identifier?.trim();
    if (!path) {
      throw new BadRequestException({
        success: false,
        error: 'path é obrigatório',
      });
    }
    return this.sintegraTotalDataService.proxyGet(path);
  }

  @Post('sintegra-total/*')
  async postSintegraTotalProxy(
    @Param('0') identifier: string,
    @Body() body: Record<string, unknown>,
  ): Promise<any> {
    const path = identifier?.trim();
    if (!path) {
      throw new BadRequestException({
        success: false,
        error: 'path é obrigatório',
      });
    }
    return this.sintegraTotalDataService.proxyPost(path, body ?? {});
  }

  // ========== ReportUtils ==========
  @Post('report-utils/mpsp/civel')
  async getMpspCertidaoCivel(
    @Body() body: { fiscal_number: string; name: string },
  ): Promise<any> {
    return this.reportUtilsDataService.getMpspCertidaoCivel(
      body.fiscal_number,
      body.name,
    );
  }

  @Post('report-utils/mpsp/criminal')
  async getMpspCertidaoCriminal(
    @Body()
    body: {
      fiscal_number: string;
      name: string;
      birth_date?: string;
      mother_name?: string;
    },
  ): Promise<any> {
    return this.reportUtilsDataService.getMpspCertidaoCriminal(
      body.fiscal_number,
      body.name,
      body.birth_date,
      body.mother_name,
    );
  }

  @Post('report-utils/lawsuits/consulta')
  async getEscavadorConsulta(
    @Body() body: { fiscal_number: string },
  ): Promise<any> {
    return this.reportUtilsDataService.getEscavadorConsulta(body.fiscal_number);
  }

  @Post('report-utils/tjmt/consulta')
  async getTjmtConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.reportUtilsDataService.getTjmtConsulta(body.fiscal_number);
  }

  @Post('report-utils/tjrs/consulta')
  async getTjrsConsulta(
    @Body() body: { fiscal_number: string; name: string },
  ): Promise<any> {
    return this.reportUtilsDataService.getTjrsConsulta(
      body.fiscal_number,
      body.name,
    );
  }

  @Post('report-utils/tjpb/consulta')
  async getTjpbConsulta(@Body() body: { fiscal_number: string }): Promise<any> {
    return this.reportUtilsDataService.getTjpbConsulta(body.fiscal_number);
  }

  @Post('report-utils/tjes/consulta')
  async getTjesConsulta(
    @Body() body: { documento?: string; fiscal_number?: string },
  ): Promise<any> {
    const doc = body.documento ?? body.fiscal_number;
    return this.reportUtilsDataService.getTjesConsulta(doc);
  }

  @Post('report-utils/tjam/consulta')
  async getTjamReportUtilsConsulta(
    @Body() body: { documento?: string; fiscal_number?: string },
  ): Promise<any> {
    const doc = body.documento ?? body.fiscal_number;
    return this.reportUtilsDataService.getTjamConsulta(doc);
  }

  @Post('report-utils/reclameaqui/consulta')
  async getReclameAquiConsulta(
    @Body() body: { fiscal_number: string },
  ): Promise<any> {
    return this.reportUtilsDataService.getReclameAquiConsulta(
      body.fiscal_number,
    );
  }

  @Post('report-utils/garantia-safra/consulta')
  async getGarantiaSafraConsulta(
    @Body() body: { fiscal_number: string },
  ): Promise<any> {
    return this.reportUtilsDataService.getGarantiaSafraConsulta(
      body.fiscal_number,
    );
  }

  @Get('report-utils/receitaws/cnpj/:cnpj')
  async getReceitawsCnpj(@Param('cnpj') cnpj: string): Promise<any> {
    return this.reportUtilsDataService.getReceitawsCnpj(cnpj);
  }

  @Post('report-utils/receitaws/consulta')
  async getReceitawsConsulta(@Body() body: { cnpj: string }): Promise<any> {
    return this.reportUtilsDataService.getReceitawsConsulta(body.cnpj);
  }

  @Post('report-utils/receitaws/consulta-lote')
  async getReceitawsConsultaLote(
    @Body() body: { cnpjs: string[] },
  ): Promise<any> {
    return this.reportUtilsDataService.getReceitawsConsultaLote(body.cnpjs);
  }

  // ========== Claude ==========
  @Post('claude/completion-lawsuits')
  async getClaudeCompletionLawsuits(
    @Body() body: { prompt: any },
  ): Promise<string> {
    return this.claudeService.getCompletionLawsuits(body.prompt);
  }

  // ========== OpenAI ==========
  @Post('openai/completion-lawsuits')
  async getOpenAICompletionLawsuits(
    @Body() body: { prompt: any },
  ): Promise<string | undefined> {
    return this.openAIService.getCompletionLawsuits(body.prompt);
  }

  @Post('openai/completion')
  async getOpenAICompletion(
    @Body() body: { query: any },
  ): Promise<string | undefined> {
    return this.openAIService.getCompletionOpenIA(body.query);
  }

  // ========== ChatPDF ==========
  @Post('chatpdf/extract')
  async extractChatPDF(
    @Body() body: { sourceId: string; query: string },
  ): Promise<string> {
    return this.chatPDFExtractor.extract(body.sourceId, body.query);
  }

  // ========== SICOR ==========
  @Get('sicor/health')
  async getSicorHealth(): Promise<string> {
    return this.sicorDataService.getHealth();
  }

  @Post('sicor/consulta')
  async getSicorConsulta(
    @Body() body: { cpfCnpj?: string },
  ): Promise<any> {
    const cpfCnpj = body?.cpfCnpj?.trim();
    if (!cpfCnpj) {
      throw new BadRequestException({
        success: false,
        error: 'cpfCnpj é obrigatório',
      });
    }
    return this.sicorDataService.getConsulta(cpfCnpj);
  }

  @Post('sicor/url')
  async addSicorUrl(
    @Body() body: { url: string },
  ): Promise<{ message: string }> {
    await this.sicorDataService.addUrl(body.url);
    return { message: 'URL adicionada com sucesso' };
  }

  @Get('sicor/url')
  async getSicorUrls(): Promise<{ urls: string[] }> {
    const urls = await this.sicorDataService.getUrls();
    return { urls };
  }

  @Delete('sicor/url')
  async deleteSicorUrls(): Promise<{ message: string }> {
    await this.sicorDataService.deleteAllUrls();
    return { message: 'Links zerados com sucesso' };
  }

  // ========== Google Maps scraper ==========
  @Get('gmaps/health')
  async getGmapsHealth(): Promise<string> {
    return this.gmapsDataService.getHealth();
  }

  @Post('gmaps/url')
  async addGmapsUrl(
    @Body() body: { url: string },
  ): Promise<{ message: string }> {
    await this.gmapsDataService.addUrl(body.url);
    return { message: 'URL adicionada com sucesso' };
  }

  @Get('gmaps/url')
  async getGmapsUrls(): Promise<{ urls: string[] }> {
    const urls = await this.gmapsDataService.getUrls();
    return { urls };
  }

  @Delete('gmaps/url')
  async deleteGmapsUrls(): Promise<{ message: string }> {
    await this.gmapsDataService.deleteAllUrls();
    return { message: 'Links zerados com sucesso' };
  }

  @Post('gmaps/jobs')
  async createGmapsJob(@Body() body: GmapsJobBody): Promise<any> {
    const keywords = Array.isArray(body?.keywords)
      ? body.keywords.map((k) => String(k).trim()).filter(Boolean)
      : [];
    if (
      keywords.length === 0 ||
      body?.lat == null ||
      body?.lon == null ||
      body?.max_time == null
    ) {
      throw new BadRequestException({
        success: false,
        error: 'keywords, lat, lon e max_time são obrigatórios',
      });
    }
    return this.gmapsDataService.createJob({
      ...body,
      keywords,
      lat: String(body.lat),
      lon: String(body.lon),
      max_time: Number(body.max_time),
    });
  }

  @Get('gmaps/jobs')
  async listGmapsJobs(): Promise<any> {
    return this.gmapsDataService.listJobs();
  }

  @Get('gmaps/jobs/:id')
  async getGmapsJob(@Param('id') id: string): Promise<any> {
    return this.gmapsDataService.getJob(id);
  }

  @Get('gmaps/jobs/:id/download')
  async downloadGmapsJob(@Param('id') id: string): Promise<any> {
    return this.gmapsDataService.downloadJob(id);
  }

  @Delete('gmaps/jobs/:id')
  async deleteGmapsJob(@Param('id') id: string): Promise<any> {
    return this.gmapsDataService.deleteJob(id);
  }

  // ========== Sintegra URLs ==========
  @Post('sintegra/url')
  async addSintegraUrl(
    @Body() body: { url?: string; urls?: string[] },
  ): Promise<{ message: string; urls: string[] }> {
    const urls = Array.isArray(body?.urls)
      ? body.urls
      : body?.url
        ? [body.url]
        : [];
    if (urls.length === 0) {
      throw new BadRequestException({
        success: false,
        error: 'informe urls (array) ou url',
      });
    }
    await this.sintegraTotalDataService.setUrls(urls);
    const saved = await this.sintegraTotalDataService.getUrls();
    return { message: 'URLs atualizadas com sucesso', urls: saved };
  }

  @Get('sintegra/url')
  async getSintegraUrls(): Promise<{ urls: string[] }> {
    const urls = await this.sintegraTotalDataService.getUrls();
    return { urls };
  }

  @Get('sintegra/health')
  async getSintegraHealth(): Promise<string> {
    return this.sintegraTotalDataService.getHealth();
  }

  @Delete('sintegra/url')
  async deleteSintegraUrls(): Promise<{ message: string }> {
    await this.sintegraTotalDataService.deleteAllUrls();
    return { message: 'Links zerados com sucesso' };
  }
}
