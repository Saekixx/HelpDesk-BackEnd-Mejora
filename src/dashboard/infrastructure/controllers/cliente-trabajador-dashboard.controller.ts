// src/dashboard/infrastructure/controllers/cliente-trabajador-dashboard.controller.ts
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { GetClienteTrabajadorKpisUseCase } from '@/dashboard/application/use-cases/get-cliente-trabajador-kpis.use-case';
import { GetClienteTrabajadorTicketsRecientesUseCase } from '@/dashboard/application/use-cases/get-cliente-trabajador-tickets-recientes.use-case';
import { GetClienteTrabajadorTecnicoAsignadoUseCase } from '@/dashboard/application/use-cases/get-cliente-trabajador-tecnico-asignado.use-case';
import { GetClienteTrabajadorVolumenTicketsUseCase } from '@/dashboard/application/use-cases/get-cliente-trabajador-volumen-tickets.use-case';
import { GetClienteTrabajadorAvisosUseCase } from '@/dashboard/application/use-cases/get-cliente-trabajador-avisos.use-case';
import { GetClienteTrabajadorTicketsRecientesQueryDto } from '../dtos/get-cliente-trabajador-tickets-recientes-query.dto';
import { GetClienteTrabajadorVolumenTicketsQueryDto } from '../dtos/get-cliente-trabajador-volumen-tickets-query.dto';
import { ClienteTrabajadorKpisResponseDto } from '../dtos/cliente-trabajador-kpis-response.dto';
import { ClienteTicketRecienteResponseDto } from '../dtos/cliente-ticket-reciente-response.dto';
import { ClienteTecnicoAsignadoResponseDto } from '../dtos/cliente-tecnico-asignado-response.dto';
import { ClienteVolumenTicketsResponseDto } from '../dtos/cliente-volumen-tickets-response.dto';
import { ClienteAvisoImportanteResponseDto } from '../dtos/cliente-aviso-importante-response.dto';
import { ParseIdUsuarioPipe } from '../pipes/parse-id-usuario.pipe';
import {
  ApiGetClienteTrabajadorKpisDocs,
  ApiGetClienteTrabajadorTicketsRecientesDocs,
  ApiGetClienteTrabajadorTecnicoAsignadoDocs,
  ApiGetClienteTrabajadorVolumenTicketsDocs,
  ApiGetClienteTrabajadorAvisosDocs,
} from '../docs/cliente-trabajador-dashboard.swagger';
import { JwtAuthGuard } from '@/auth/infrastructure/guards/jwt-auth.guard';
import { RoleGuard } from '@/auth/infrastructure/guards/role.guard';
import { Roles } from '@/auth/infrastructure/decorators/roles.decorator';
import { CurrentUser } from '@/auth/infrastructure/decorators/current-user.decorator';
import { RolEnum } from '@/auth/domain/enums/rol.enum';

// Bloques independientes del dashboard del cliente trabajador, para refrescarlos por separado.
// El trabajador se identifica con el `sub` del JWT (id_usuario), nunca por parámetro; el pipe lo
// convierte a entero positivo (llega como string) o responde 401 antes de llegar a Prisma.
@ApiTags('Dashboard Cliente Trabajador')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RoleGuard)
@Controller('dashboard/cliente-trabajador')
@Roles(RolEnum.CLIENTE_TRABAJADOR)
export class ClienteTrabajadorDashboardController {
  constructor(
    private readonly getClienteTrabajadorKpisUseCase: GetClienteTrabajadorKpisUseCase,
    private readonly getClienteTrabajadorTicketsRecientesUseCase: GetClienteTrabajadorTicketsRecientesUseCase,
    private readonly getClienteTrabajadorTecnicoAsignadoUseCase: GetClienteTrabajadorTecnicoAsignadoUseCase,
    private readonly getClienteTrabajadorVolumenTicketsUseCase: GetClienteTrabajadorVolumenTicketsUseCase,
    private readonly getClienteTrabajadorAvisosUseCase: GetClienteTrabajadorAvisosUseCase,
  ) {}

  @Get('kpis')
  @ApiGetClienteTrabajadorKpisDocs()
  async getKpis(
    @CurrentUser('sub', ParseIdUsuarioPipe) idTrabajador: number,
  ): Promise<{ message: string; data: ClienteTrabajadorKpisResponseDto }> {
    const data =
      await this.getClienteTrabajadorKpisUseCase.execute(idTrabajador);
    return {
      message: 'KPIs del cliente trabajador obtenidos exitosamente',
      data,
    };
  }

  @Get('tickets-recientes')
  @ApiGetClienteTrabajadorTicketsRecientesDocs()
  async getTicketsRecientes(
    @CurrentUser('sub', ParseIdUsuarioPipe) idTrabajador: number,
    @Query() query: GetClienteTrabajadorTicketsRecientesQueryDto,
  ): Promise<{ message: string; data: ClienteTicketRecienteResponseDto[] }> {
    const data = await this.getClienteTrabajadorTicketsRecientesUseCase.execute(
      idTrabajador,
      query,
    );
    return { message: 'Tickets recientes obtenidos exitosamente', data };
  }

  @Get('tecnico-asignado')
  @ApiGetClienteTrabajadorTecnicoAsignadoDocs()
  async getTecnicoAsignado(
    @CurrentUser('sub', ParseIdUsuarioPipe) idTrabajador: number,
  ): Promise<{
    message: string;
    data: ClienteTecnicoAsignadoResponseDto | null;
  }> {
    const data =
      await this.getClienteTrabajadorTecnicoAsignadoUseCase.execute(
        idTrabajador,
      );
    return {
      message: data
        ? 'Técnico asignado obtenido exitosamente'
        : 'No hay un técnico asignado actualmente',
      data,
    };
  }

  @Get('volumen-tickets')
  @ApiGetClienteTrabajadorVolumenTicketsDocs()
  async getVolumenTickets(
    @CurrentUser('sub', ParseIdUsuarioPipe) idTrabajador: number,
    @Query() query: GetClienteTrabajadorVolumenTicketsQueryDto,
  ): Promise<{ message: string; data: ClienteVolumenTicketsResponseDto }> {
    const data = await this.getClienteTrabajadorVolumenTicketsUseCase.execute(
      idTrabajador,
      query,
    );
    return { message: 'Volumen de tickets obtenido exitosamente', data };
  }

  @Get('avisos')
  @ApiGetClienteTrabajadorAvisosDocs()
  async getAvisos(
    @CurrentUser('sub', ParseIdUsuarioPipe) idTrabajador: number,
  ): Promise<{ message: string; data: ClienteAvisoImportanteResponseDto[] }> {
    const data =
      await this.getClienteTrabajadorAvisosUseCase.execute(idTrabajador);
    return { message: 'Avisos obtenidos exitosamente', data };
  }
}
