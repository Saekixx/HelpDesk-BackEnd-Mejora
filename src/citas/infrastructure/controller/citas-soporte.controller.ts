import {
  Controller,
  Post,
  Body,
  Get,
  Patch,
  UseGuards,
  Query,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { CreateCitaDto } from '../dto/create-cita.dto';
import { EnCaminoCitaDto } from '../dto/en-camino-cita.dto';
import { ReprogramarCitaDto } from '../dto/reprogramar-cita.dto';
import { CompletarCitaDto } from '../dto/completar-cita.dto';
import { CancelarCitaDto } from '../dto/cancelar-cita.dto';
import { CreateCitaAndDerivateTicketUseCase } from '@/citas/application/use-case/citas/create-cita-and-derivate-ticket.use-case';
import { FindByCitaDetalleUseCase } from '@/citas/application/use-case/citas/find-by-cita-detalle.use-case';
import { GetCitasUseCase } from '@/citas/application/use-case/citas/get-citas.use-case';
import { PonerEnCaminoCitaUseCase } from '@/citas/application/use-case/citas/poner-en-camino-cita.use-case';
import { ReprogramarCitaUseCase } from '@/citas/application/use-case/citas/reprogramar-cita.use-case';
import { CompletarCitaUseCase } from '@/citas/application/use-case/citas/completar-cita.use-case';
import { CancelarCitaUseCase } from '@/citas/application/use-case/citas/cancelar-cita.use-case';
import {
  ApiCancelarCitaSwagger,
  ApiCompletarCitaSwagger,
  ApiCreateCitaAndDerivateTicketSwagger,
  ApiGetCitaDetalleSwagger,
  ApiGetCitasSwagger,
  ApiPonerEnCaminoCitaSwagger,
  ApiReprogramarCitaSwagger,
} from '../docs/citas-soporte.swagger';
import { JwtAuthGuard, JwtPayload } from '@/auth/infrastructure/guards/jwt-auth.guard';
import { RoleGuard } from '@/auth/infrastructure/guards/role.guard';
import { Roles } from '@/auth/infrastructure/decorators/roles.decorator';
import { RolEnum } from '@/auth/domain/enums/rol.enum';
import { CitaSoporteFilterDto } from '../dto/cita-soporte-filter.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '@/auth/infrastructure/decorators/current-user.decorator';

@ApiTags('Citas de Soporte')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RoleGuard)
@Controller('citas-soporte')
export class CitasSoporteController {
  constructor(
    private readonly createCitaAndDerivateTicketUseCase: CreateCitaAndDerivateTicketUseCase,
    private readonly getCitasUseCase: GetCitasUseCase,
    private readonly findByCitaDetalleUseCase: FindByCitaDetalleUseCase,
    private readonly ponerEnCaminoCitaUseCase: PonerEnCaminoCitaUseCase,
    private readonly reprogramarCitaUseCase: ReprogramarCitaUseCase,
    private readonly completarCitaUseCase: CompletarCitaUseCase,
    private readonly cancelarCitaUseCase: CancelarCitaUseCase,
  ) {}

  @Get()
  @Roles(
    RolEnum.ADMINISTRADOR,
    RolEnum.SOPORTE_INSITU,
    RolEnum.SOPORTE_TECNICO,
    RolEnum.CLIENTE_TRABAJADOR,
  )
  @ApiGetCitasSwagger()
  async findAll(@Query() query: CitaSoporteFilterDto) {
    const {
      search,
      id_cliente,
      id_sucursal,
      soporte_tecnico,
      soporte_insitu,
      cliente_trabajador,
      estado,
      fecha_programada,
      page,
      limit,
    } = query;

    const result = await this.getCitasUseCase.execute({
      search,
      id_cliente,
      id_sucursal,
      soporte_tecnico,
      soporte_insitu,
      cliente_trabajador,
      estado,
      fecha_programada,
      page,
      limit,
    });

    return {
      message: 'Citas de soporte obtenidas correctamente',
      data: result.data,
      meta: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    };
  }

  @Get(':id')
  @Roles(
    RolEnum.ADMINISTRADOR,
    RolEnum.SOPORTE_INSITU,
    RolEnum.SOPORTE_TECNICO,
    RolEnum.CLIENTE_TRABAJADOR,
  )
  @ApiGetCitaDetalleSwagger()
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    const data = await this.findByCitaDetalleUseCase.execute(id, user);
    return {
      message: 'Cita de soporte obtenida exitosamente',
      data,
    };
  }

  @Post('derivar')
  @ApiCreateCitaAndDerivateTicketSwagger()
  async derivarTicketInSitu(@Body() dto: CreateCitaDto) {
    return await this.createCitaAndDerivateTicketUseCase.execute(dto);
  }

  @Patch(':id/en-camino')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_INSITU, RolEnum.SOPORTE_TECNICO)
  @ApiPonerEnCaminoCitaSwagger()
  async ponerEnCamino(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: EnCaminoCitaDto = {},
  ) {
    const data = await this.ponerEnCaminoCitaUseCase.execute(
      id,
      undefined,
      dto?.observaciones,
    );
    return {
      message: 'Cita marcada como En_Camino exitosamente',
      data,
    };
  }

  @Patch(':id/reprogramar')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_INSITU, RolEnum.SOPORTE_TECNICO)
  @ApiReprogramarCitaSwagger()
  async reprogramar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReprogramarCitaDto,
  ) {
    const data = await this.reprogramarCitaUseCase.execute({
      idCita: id,
      fechaProgramada: dto.fecha_programada,
      horaInicio: dto.hora_inicio,
      horaFin: dto.hora_fin,
      motivo: dto.motivo,
    });
    return {
      message: 'Cita reprogramada exitosamente',
      data,
    };
  }

  @Patch(':id/completar')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_INSITU, RolEnum.SOPORTE_TECNICO)
  @ApiCompletarCitaSwagger()
  async completar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CompletarCitaDto,
  ) {
    const data = await this.completarCitaUseCase.execute({
      idCita: id,
      observaciones: dto.observaciones,
      horaFin: dto.hora_fin,
    });
    return {
      message: 'Cita completada exitosamente',
      data,
    };
  }

  @Patch(':id/cancelar')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_INSITU, RolEnum.SOPORTE_TECNICO)
  @ApiCancelarCitaSwagger()
  async cancelar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CancelarCitaDto,
  ) {
    const data = await this.cancelarCitaUseCase.execute({
      idCita: id,
      motivo: dto.motivo,
    });
    return {
      message: 'Cita cancelada exitosamente',
      data,
    };
  }
}