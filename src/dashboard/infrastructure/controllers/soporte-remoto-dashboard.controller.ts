// src/dashboard/infrastructure/controllers/soporte-remoto-dashboard.controller.ts
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { GetSoporteRemotoKpisUseCase } from '@/dashboard/application/use-cases/get-soporte-remoto-kpis.use-case';
import { GetSoporteColaTrabajoUseCase } from '@/dashboard/application/use-cases/get-soporte-cola-trabajo.use-case';
import { GetSoporteDerivacionesInSituUseCase } from '@/dashboard/application/use-cases/get-soporte-derivaciones-insitu.use-case';
import { GetSoporteFlujoTicketsUseCase } from '@/dashboard/application/use-cases/get-soporte-flujo-tickets.use-case';
import { GetSoporteColaTrabajoQueryDto } from '../dtos/get-soporte-cola-trabajo-query.dto';
import { GetSoporteFlujoTicketsQueryDto } from '../dtos/get-soporte-flujo-tickets-query.dto';
import { SoporteRemotoKpisResponseDto } from '../dtos/soporte-remoto-kpis-response.dto';
import { SoporteColaTicketResponseDto } from '../dtos/soporte-cola-ticket-response.dto';
import { SoporteDerivacionInSituResponseDto } from '../dtos/soporte-derivacion-insitu-response.dto';
import { SoporteFlujoSemanalResponseDto } from '../dtos/soporte-flujo-semanal-response.dto';
import { ParseIdSoportePipe } from '../pipes/parse-id-soporte.pipe';
import {
  ApiGetSoporteRemotoKpisDocs,
  ApiGetSoporteColaTrabajoDocs,
  ApiGetSoporteDerivacionesInSituDocs,
  ApiGetSoporteFlujoTicketsDocs,
} from '../docs/dashboard.swagger';
import { JwtAuthGuard } from '@/auth/infrastructure/guards/jwt-auth.guard';
import { RoleGuard } from '@/auth/infrastructure/guards/role.guard';
import { Roles } from '@/auth/infrastructure/decorators/roles.decorator';
import { CurrentUser } from '@/auth/infrastructure/decorators/current-user.decorator';
import { RolEnum } from '@/auth/domain/enums/rol.enum';

// Bloques independientes del dashboard del técnico remoto, para refrescarlos por separado
// (p. ej. ante eventos en tiempo real). El técnico se identifica con el `sub` del JWT
// (id_usuario), nunca por parámetro.
@ApiTags('Dashboard Soporte Remoto')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RoleGuard)
@Controller('dashboard/soporte-remoto')
@Roles(RolEnum.SOPORTE_TECNICO)
export class SoporteRemotoDashboardController {
  constructor(
    private readonly getSoporteRemotoKpisUseCase: GetSoporteRemotoKpisUseCase,
    private readonly getSoporteColaTrabajoUseCase: GetSoporteColaTrabajoUseCase,
    private readonly getSoporteDerivacionesInSituUseCase: GetSoporteDerivacionesInSituUseCase,
    private readonly getSoporteFlujoTicketsUseCase: GetSoporteFlujoTicketsUseCase,
  ) {}

  @Get('kpis')
  @ApiGetSoporteRemotoKpisDocs()
  async getKpis(
    @CurrentUser('sub', ParseIdSoportePipe) idSoporte: number,
  ): Promise<{ message: string; data: SoporteRemotoKpisResponseDto }> {
    const data = await this.getSoporteRemotoKpisUseCase.execute(idSoporte);
    return { message: 'KPIs de soporte remoto obtenidos exitosamente', data };
  }

  @Get('cola-trabajo')
  @ApiGetSoporteColaTrabajoDocs()
  async getColaTrabajo(
    @CurrentUser('sub', ParseIdSoportePipe) idSoporte: number,
    @Query() query: GetSoporteColaTrabajoQueryDto,
  ): Promise<{ message: string; data: SoporteColaTicketResponseDto[] }> {
    const data = await this.getSoporteColaTrabajoUseCase.execute(
      idSoporte,
      query,
    );
    return { message: 'Cola de trabajo obtenida exitosamente', data };
  }

  @Get('derivaciones-insitu')
  @ApiGetSoporteDerivacionesInSituDocs()
  async getDerivacionesInSitu(
    @CurrentUser('sub', ParseIdSoportePipe) idSoporte: number,
  ): Promise<{ message: string; data: SoporteDerivacionInSituResponseDto[] }> {
    const data =
      await this.getSoporteDerivacionesInSituUseCase.execute(idSoporte);
    return { message: 'Derivaciones In Situ obtenidas exitosamente', data };
  }

  @Get('flujo-tickets')
  @ApiGetSoporteFlujoTicketsDocs()
  async getFlujoTickets(
    @CurrentUser('sub', ParseIdSoportePipe) idSoporte: number,
    @Query() query: GetSoporteFlujoTicketsQueryDto,
  ): Promise<{ message: string; data: SoporteFlujoSemanalResponseDto }> {
    const data = await this.getSoporteFlujoTicketsUseCase.execute(
      idSoporte,
      query,
    );
    return { message: 'Flujo de tickets obtenido exitosamente', data };
  }
}
