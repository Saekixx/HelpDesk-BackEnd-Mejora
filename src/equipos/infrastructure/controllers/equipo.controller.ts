import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { GetEquiposUseCase } from '@/equipos/application/use-cases/get-equipos.use-case';
import { GetEquipoByIdUseCase } from '@/equipos/application/use-cases/get-equipo-by-id.use-case';
import { CreateEquipoUseCase } from '@/equipos/application/use-cases/create-equipo.use-case';
import { CambiarEstadoEquipoUseCase } from '@/equipos/application/use-cases/cambiar-estado-equipo.use-case';
import { LiberarEquipoUseCase } from '@/equipos/application/use-cases/liberar-equipo.use-case';
import { AsignarEquipoUseCase } from '@/equipos/application/use-cases/asignar-equipo.use-case';
import { MontarComponenteStockUseCase } from '@/equipos/application/use-cases/montar-componente-stock.use-case';
import { RegistrarEInstalarComponenteUseCase } from '@/equipos/application/use-cases/registrar-e-instalar-componente.use-case';
import { ReemplazarComponenteStockUseCase } from '@/equipos/application/use-cases/reemplazar-componente-stock.use-case';
import { RegistrarEReemplazarComponenteUseCase } from '@/equipos/application/use-cases/registrar-e-reemplazar-componente.use-case';
import { AsignarSoftwareStockUseCase } from '@/equipos/application/use-cases/asignar-software-stock.use-case';
import { RegistrarYAsignarSoftwareUseCase } from '@/equipos/application/use-cases/registrar-y-asignar-software.use-case';
import { ReemplazarSoftwareStockUseCase } from '@/equipos/application/use-cases/reemplazar-software-stock.use-case';
import { RegistrarYReemplazarSoftwareUseCase } from '@/equipos/application/use-cases/registrar-y-reemplazar-software.use-case';
import { GetEquiposQueryDto } from '../dtos/get-equipos-query.dto';
import { GetEquipoOptionsQueryDto } from '../dtos/get-equipo-options-query.dto';
import { CreateEquipoHttpDto } from '../dtos/create-equipo-http.dto';
import { AsignarEquipoHttpDto } from '../dtos/asignar-equipo-http.dto';
import { MontarComponenteStockHttpDto } from '../dtos/montar-componente-stock-http.dto';
import { RegistrarInstalarComponenteHttpDto } from '../dtos/registrar-instalar-componente-http.dto';
import { ReemplazarComponenteStockHttpDto } from '../dtos/reemplazar-componente-stock-http.dto';
import { RegistrarReemplazarComponenteHttpDto } from '../dtos/registrar-reemplazar-componente-http.dto';
import { AsignarSoftwareStockHttpDto } from '../dtos/asignar-software-stock-http.dto';
import { RegistrarAsignarSoftwareHttpDto } from '../dtos/registrar-asignar-software-http.dto';
import { ReemplazarSoftwareStockHttpDto } from '../dtos/reemplazar-software-stock-http.dto';
import { RegistrarReemplazarSoftwareHttpDto } from '../dtos/registrar-reemplazar-software-http.dto';
import {
  JwtAuthGuard,
  JwtPayload,
} from '@/auth/infrastructure/guards/jwt-auth.guard';
import { CurrentUser } from '@/auth/infrastructure/decorators/current-user.decorator';
import { RoleGuard } from '@/auth/infrastructure/guards/role.guard';
import { Roles } from '@/auth/infrastructure/decorators/roles.decorator';
import { RolEnum } from '@/auth/domain/enums/rol.enum';
import {
  ApiFindAllEquiposSwagger,
  ApiFindEquipoByIdSwagger,
  ApiCreateEquipoSwagger,
  ApiCambiarEstadoEquipoSwagger,
  ApiLiberarEquipoSwagger,
  ApiAsignarEquipoSwagger,
  ApiMontarComponenteStockSwagger,
  ApiRegistrarEInstalarComponenteSwagger,
  ApiReemplazarComponenteStockSwagger,
  ApiRegistrarEReemplazarComponenteSwagger,
  ApiAsignarSoftwareStockSwagger,
  ApiRegistrarYAsignarSoftwareSwagger,
  ApiReemplazarSoftwareStockSwagger,
  ApiRegistrarYReemplazarSoftwareSwagger,
  ApiGetEquipoOptionsSwagger,
  ApiGetEquipoEstadisticasSwagger,
} from '../docs/equipo.swagger';
import { GetEquipoOptionsUseCase } from '@/equipos/application/use-cases/get-equipo-options.use-case';
import { GetEquipoEstadisticasUseCase } from '@/equipos/application/use-cases/get-equipo-estadisticas.use-case';
import { normalizarIdTecnico } from '@/equipos/application/utils/id-tecnico.util';

@ApiTags('Equipos')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RoleGuard)
@Controller('equipos')
export class EquipoController {
  constructor(
    private readonly getEquiposUseCase: GetEquiposUseCase,
    private readonly getEquipoByIdUseCase: GetEquipoByIdUseCase,
    private readonly getEquipoOptionsUseCase: GetEquipoOptionsUseCase,
    private readonly getEquipoEstadisticasUseCase: GetEquipoEstadisticasUseCase,
    private readonly createEquipoUseCase: CreateEquipoUseCase,
    private readonly cambiarEstadoEquipoUseCase: CambiarEstadoEquipoUseCase,
    private readonly liberarEquipoUseCase: LiberarEquipoUseCase,
    private readonly asignarEquipoUseCase: AsignarEquipoUseCase,
    private readonly montarComponenteStockUseCase: MontarComponenteStockUseCase,
    private readonly registrarEInstalarComponenteUseCase: RegistrarEInstalarComponenteUseCase,
    private readonly reemplazarComponenteStockUseCase: ReemplazarComponenteStockUseCase,
    private readonly registrarEReemplazarComponenteUseCase: RegistrarEReemplazarComponenteUseCase,
    private readonly asignarSoftwareStockUseCase: AsignarSoftwareStockUseCase,
    private readonly registrarYAsignarSoftwareUseCase: RegistrarYAsignarSoftwareUseCase,
    private readonly reemplazarSoftwareStockUseCase: ReemplazarSoftwareStockUseCase,
    private readonly registrarYReemplazarSoftwareUseCase: RegistrarYReemplazarSoftwareUseCase,
  ) {}

  // `user.sub` llega del JWT como string en tiempo de ejecución aunque
  // `JwtPayload.sub` esté tipado como number. Se normaliza a entero positivo
  // para que nunca llegue un string o NaN a `id_tecnico_resp` (Int?) en Prisma.
  private idTecnico(user: JwtPayload): number | undefined {
    return normalizarIdTecnico(user.sub);
  }

  @Get()
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_INSITU, RolEnum.SOPORTE_TECNICO, RolEnum.CLIENTE_TRABAJADOR)
  @ApiFindAllEquiposSwagger()
  async findAll(
    @Query() query: GetEquiposQueryDto,
    @CurrentUser() user: JwtPayload,
  ) {
    const { data, ...meta } = await this.getEquiposUseCase.execute(query, user);
    return {
      message: 'Equipos obtenidos exitosamente',
      data: { data, meta },
    };
  }

  @Get('options')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_INSITU, RolEnum.SOPORTE_TECNICO, RolEnum.CLIENTE_TRABAJADOR)
  @ApiGetEquipoOptionsSwagger()
  async getEquipoOptions(
    @Query() query: GetEquipoOptionsQueryDto,
    @CurrentUser() user: JwtPayload,
  ) {
    const data = await this.getEquipoOptionsUseCase.execute(query, user);
    return { message: 'Opciones de equipos obtenidas exitosamente', data };
  }

  // Debe declararse antes de `@Get(':id')`; si no, "estadisticas" se
  // interpretaría como un id y `ParseIntPipe` respondería 400.
  @Get('estadisticas')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_INSITU, RolEnum.SOPORTE_TECNICO, RolEnum.CLIENTE_TRABAJADOR)
  @ApiGetEquipoEstadisticasSwagger()
  async getEstadisticas() {
    const data = await this.getEquipoEstadisticasUseCase.execute();
    return {
      message: 'Estadísticas del inventario de equipos obtenidas exitosamente',
      data,
    };
  }

  @Get(':id')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_INSITU, RolEnum.SOPORTE_TECNICO, RolEnum.CLIENTE_TRABAJADOR)
  @ApiFindEquipoByIdSwagger()
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    const data = await this.getEquipoByIdUseCase.execute(id, user);
    return { message: 'Equipo obtenido exitosamente', data };
  }

  @Post()
  @Roles(RolEnum.ADMINISTRADOR)
  @ApiCreateEquipoSwagger()
  async create(@Body() dto: CreateEquipoHttpDto) {
    const data = await this.createEquipoUseCase.execute(dto);
    return { message: 'Equipo creado exitosamente', data };
  }

  @Patch(':id/estado')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_TECNICO, RolEnum.SOPORTE_INSITU)
  @ApiCambiarEstadoEquipoSwagger()
  async cambiarEstado(@Param('id', ParseIntPipe) id: number) {
    const data = await this.cambiarEstadoEquipoUseCase.execute(id);
    return { message: 'Estado del equipo actualizado exitosamente', data };
  }

  @Patch(':id/liberar')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_TECNICO, RolEnum.SOPORTE_INSITU)
  @ApiLiberarEquipoSwagger()
  async liberar(@Param('id', ParseIntPipe) id: number) {
    await this.liberarEquipoUseCase.execute(id);
    return { message: 'Equipo liberado exitosamente', data: null };
  }

  @Patch(':id/asignar')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_TECNICO, RolEnum.SOPORTE_INSITU)
  @ApiAsignarEquipoSwagger()
  async asignar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AsignarEquipoHttpDto,
  ) {
    await this.asignarEquipoUseCase.execute(id, dto);
    return { message: 'Equipo asignado exitosamente', data: null };
  }

  // El técnico responsable del movimiento es el usuario autenticado que
  // realiza la instalación (no se acepta en el body).
  @Post(':id/componentes/montar-stock')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_TECNICO, RolEnum.SOPORTE_INSITU)
  @ApiMontarComponenteStockSwagger()
  async montarComponenteStock(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: MontarComponenteStockHttpDto,
    @CurrentUser() user: JwtPayload,
  ) {
    await this.montarComponenteStockUseCase.execute(
      id,
      dto,
      this.idTecnico(user),
    );
    return { message: 'Componente montado exitosamente', data: null };
  }

  @Post(':id/componentes/registrar-instalar')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_TECNICO, RolEnum.SOPORTE_INSITU)
  @ApiRegistrarEInstalarComponenteSwagger()
  async registrarEInstalarComponente(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RegistrarInstalarComponenteHttpDto,
    @CurrentUser() user: JwtPayload,
  ) {
    await this.registrarEInstalarComponenteUseCase.execute(
      id,
      dto,
      this.idTecnico(user),
    );
    return {
      message: 'Componente registrado e instalado exitosamente',
      data: null,
    };
  }

  // El técnico responsable del movimiento es el usuario autenticado que
  // realiza el reemplazo (no se acepta en el body). `idHardwareActual` es el
  // componente que sale del equipo.
  @Post(':id/componentes/:idHardwareActual/reemplazar-stock')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_TECNICO, RolEnum.SOPORTE_INSITU)
  @ApiReemplazarComponenteStockSwagger()
  async reemplazarComponenteStock(
    @Param('id', ParseIntPipe) id: number,
    @Param('idHardwareActual', ParseIntPipe) idHardwareActual: number,
    @Body() dto: ReemplazarComponenteStockHttpDto,
    @CurrentUser() user: JwtPayload,
  ) {
    await this.reemplazarComponenteStockUseCase.execute(
      id,
      idHardwareActual,
      dto,
      this.idTecnico(user),
    );
    return { message: 'Componente reemplazado exitosamente', data: null };
  }

  @Post(':id/componentes/:idHardwareActual/registrar-reemplazar')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_TECNICO, RolEnum.SOPORTE_INSITU)
  @ApiRegistrarEReemplazarComponenteSwagger()
  async registrarEReemplazarComponente(
    @Param('id', ParseIntPipe) id: number,
    @Param('idHardwareActual', ParseIntPipe) idHardwareActual: number,
    @Body() dto: RegistrarReemplazarComponenteHttpDto,
    @CurrentUser() user: JwtPayload,
  ) {
    await this.registrarEReemplazarComponenteUseCase.execute(
      id,
      idHardwareActual,
      dto,
      this.idTecnico(user),
    );
    return {
      message: 'Componente registrado y reemplazado exitosamente',
      data: null,
    };
  }

  // El técnico responsable es el usuario autenticado que realiza la asignación
  // (no se acepta en el body).
  @Post(':id/software/asignar-stock')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_TECNICO, RolEnum.SOPORTE_INSITU)
  @ApiAsignarSoftwareStockSwagger()
  async asignarSoftwareStock(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AsignarSoftwareStockHttpDto,
    @CurrentUser() user: JwtPayload,
  ) {
    await this.asignarSoftwareStockUseCase.execute(
      id,
      dto,
      this.idTecnico(user),
    );
    return { message: 'Software asignado exitosamente', data: null };
  }

  @Post(':id/software/registrar-asignar')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_TECNICO, RolEnum.SOPORTE_INSITU)
  @ApiRegistrarYAsignarSoftwareSwagger()
  async registrarYAsignarSoftware(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RegistrarAsignarSoftwareHttpDto,
    @CurrentUser() user: JwtPayload,
  ) {
    await this.registrarYAsignarSoftwareUseCase.execute(
      id,
      dto,
      this.idTecnico(user),
    );
    return {
      message: 'Software registrado y asignado exitosamente',
      data: null,
    };
  }

  // El técnico responsable es el usuario autenticado que realiza el reemplazo
  // (no se acepta en el body). `idSoftwareEquipos` es la asignación de
  // software_equipos (la licencia instalada) que sale del equipo.
  @Post(':id/software/:idSoftwareEquipos/reemplazar-stock')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_TECNICO, RolEnum.SOPORTE_INSITU)
  @ApiReemplazarSoftwareStockSwagger()
  async reemplazarSoftwareStock(
    @Param('id', ParseIntPipe) id: number,
    @Param('idSoftwareEquipos', ParseIntPipe) idSoftwareEquipos: number,
    @Body() dto: ReemplazarSoftwareStockHttpDto,
    @CurrentUser() user: JwtPayload,
  ) {
    await this.reemplazarSoftwareStockUseCase.execute(
      id,
      idSoftwareEquipos,
      dto,
      this.idTecnico(user),
    );
    return { message: 'Licencia reemplazada exitosamente', data: null };
  }

  @Post(':id/software/:idSoftwareEquipos/registrar-reemplazar')
  @Roles(RolEnum.ADMINISTRADOR, RolEnum.SOPORTE_TECNICO, RolEnum.SOPORTE_INSITU)
  @ApiRegistrarYReemplazarSoftwareSwagger()
  async registrarYReemplazarSoftware(
    @Param('id', ParseIntPipe) id: number,
    @Param('idSoftwareEquipos', ParseIntPipe) idSoftwareEquipos: number,
    @Body() dto: RegistrarReemplazarSoftwareHttpDto,
    @CurrentUser() user: JwtPayload,
  ) {
    await this.registrarYReemplazarSoftwareUseCase.execute(
      id,
      idSoftwareEquipos,
      dto,
      this.idTecnico(user),
    );
    return {
      message: 'Software registrado y licencia reemplazada exitosamente',
      data: null,
    };
  }
}
