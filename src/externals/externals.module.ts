import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { MongooseModule } from '@nestjs/mongoose';
import { ExternalsController } from './externals.controller';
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
import { GmapsDataService } from './gmaps_data';
import { ReportUtilsDataService } from './report_utils_data';
import { ClaudeService } from './chat_claude';
import { OpenAIService } from './chat_ia';
import { ChatPDFExtractor } from './chatpdf';
import { DdpositivoService } from './ddpositivo_data';
import { LogsService } from './logs.service';
import { Log, LogSchema } from './schemas/logs.schema';
import {
  LogRestritivo,
  LogRestritivoSchema,
} from './schemas/log_restritivo.schema';
import { LogRestritivoService } from './log_restritivo.service';
import { LoggingInterceptor } from './logging.interceptor';
import { ApiKeyGuard } from './api-key.guard';
import { MailModule } from './common/mail.module';

@Module({
  imports: [
    HttpModule,
    MailModule,
    MongooseModule.forFeature([
      { name: Log.name, schema: LogSchema },
      { name: LogRestritivo.name, schema: LogRestritivoSchema },
    ]),
  ],
  controllers: [ExternalsController],
  providers: [
    LogsService,
    LogRestritivoService,
    LoggingInterceptor,
    ApiKeyGuard,
    BigDataService,
    DirectDataService,
    WindService,
    EscavadorDataService,
    InfoSimplesDataService,
    BoaVistaService,
    RRService,
    CheckProService,
    BndesService,
    SPCService,
    FarmScraperService,
    SintegraTotalDataService,
    SicorDataService,
    GmapsDataService,
    ReportUtilsDataService,
    ClaudeService,
    OpenAIService,
    ChatPDFExtractor,
    DdpositivoService,
  ],
  exports: [
    LogsService,
    LogRestritivoService,
    BigDataService,
    DirectDataService,
    WindService,
    EscavadorDataService,
    InfoSimplesDataService,
    BoaVistaService,
    RRService,
    CheckProService,
    BndesService,
    SPCService,
    FarmScraperService,
    SintegraTotalDataService,
    SicorDataService,
    GmapsDataService,
    ReportUtilsDataService,
    ClaudeService,
    OpenAIService,
    ChatPDFExtractor,
    DdpositivoService,
  ],
})
export class ExternalsModule {}
