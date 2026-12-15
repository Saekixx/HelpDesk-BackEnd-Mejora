// src/dashboard/infrastructure/controllers/soporte-insitu-dashboard.controller.ts
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { GetSoporteInsituKpisUseCase } from '@/dashboard/application/use-cases/get-soporte-insitu-kpis.use-case';
import { GetSoporteInsituColaTrabajoUseCase } from '@/dashboard/application/use-cases/get-soporte-insitu-cola-trabajo.use-case';
import { GetSoporteInsituFlujoCitasUseCase } from '@/dashboard/application/use-cases/get-soporte-insitu-flujo-citas.use-case';
import { GetSoporteInsituColaTrabajoQueryDto } from '../dtos/get-soporte-insitu-cola-trabajo-query.dto';
import { GetSoporteInsituFlujoCitasQueryDto } from '../dtos/get-soporte-insitu-flujo-citas-query.dto';
import { SoporteInsituKpisResponseDto } from '../dtos/soporte-insitu-kpis-response.dto';
import { SoporteInsituColaCitaResponseDto } from '../dtos/soporte-insitu-cola-cita-response.dto';
import { SoporteInsituFlujoSemanalResponseDto } from '../dtos/soporte-insitu-flujo-semanal-response.dto';
import { ParseIdUsuarioPipe } from '../pipes/parse-id-usuario.pipe';
import {
  ApiGetSoporteInsituColaTrabajoDocs,
  ApiGetSoporteInsituFlujoCitasDocs,
  ApiGetSoporteInsituKpisDocs,
} from '../docs/dashboard.swagger';
import { JwtAuthGuard } from '@/auth/infrastructure/guards/jwt-auth.guard';
import { RoleGuard } from '@/auth/infrastructure/guards/role.guard';
import { Roles } from '@/auth/infrastructure/decorators/roles.decorator';
import { CurrentUser } from '@/auth/infrastructure/decorators/current-user.decorator';
import { RolEnum } from '@/auth/domain/enums/rol.enum';

// Bloques independientes del dashboard del técnico insitu, para refrescarlos por separado
// en el front (cada widget llama su propio endpoint).
// Flujo de datos de cada bloque: JWT -> JwtAuthGuard/RoleGuard -> este controlador
// (extrae el id con @CurrentUser + ParseIdUsuarioPipe) -> caso de uso -> repositorio
// Prisma sobre `citas_soporte` -> mapper -> { message, data } de vuelta al front.
// El técnico se identifica con el `sub` del JWT (id_usuario), nunca por parámetro:
// así nadie puede consultar la agenda de otro técnico insitu.
@ApiTags('Dashboard Soporte Insitu')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RoleGuard)
@Controller('dashboard/soporte-insitu')
@Roles(RolEnum.SOPORTE_INSITU)
export class SoporteInsituDashboardController {
  constructor(
    private readonly getKpisUseCase: GetSoporteInsituKpisUseCase,
    private readonly getColaTrabajoUseCase: GetSoporteInsituColaTrabajoUseCase,
    private readonly getFlujoCitasUseCase: GetSoporteInsituFlujoCitasUseCase,
  ) {}

  // Widget de tarjetas KPI del front: citas de hoy, en curso y completadas de la semana.
  @Get('kpis')
  @ApiGetSoporteInsituKpisDocs()
  async getKpis(
    @CurrentUser('sub', ParseIdUsuarioPipe) idTecnico: number,
  ): Promise<{ message: string; data: SoporteInsituKpisResponseDto }> {
    const data = await this.getKpisUseCase.execute(idTecnico);
    return { message: 'KPIs de soporte insitu obtenidos exitosamente', data };
  }

  // Widget de agenda del front: próximas visitas del técnico; `queueLimit` lo manda
  // el front por querystring y el DTO/use-case lo limitan a 1-50.
  @Get('cola-trabajo')
  @ApiGetSoporteInsituColaTrabajoDocs()
  async getColaTrabajo(
    @CurrentUser('sub', ParseIdUsuarioPipe) idTecnico: number,
    @Query() query: GetSoporteInsituColaTrabajoQueryDto,
  ): Promise<{ message: string; data: SoporteInsituColaCitaResponseDto[] }> {
    const data = await this.getColaTrabajoUseCase.execute(idTecnico, query);
    return {
      message: 'Cola de trabajo de soporte insitu obtenida exitosamente',
      data,
    };
  }

  // Widget de gráfico del front: asignadas vs completadas por día; `days` viene por
  // querystring (1-31, default 7) para ajustar la ventana del gráfico.
  @Get('flujo-citas')
  @ApiGetSoporteInsituFlujoCitasDocs()
  async getFlujoCitas(
    @CurrentUser('sub', ParseIdUsuarioPipe) idTecnico: number,
    @Query() query: GetSoporteInsituFlujoCitasQueryDto,
  ): Promise<{ message: string; data: SoporteInsituFlujoSemanalResponseDto }> {
    const data = await this.getFlujoCitasUseCase.execute(idTecnico, query);
    return {
      message: 'Flujo de citas de soporte insitu obtenido exitosamente',
      data,
    };
  }
}
