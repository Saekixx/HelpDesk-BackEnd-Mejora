import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/infrastructure/prisma/prisma.service';
import {
  EquipoRepositoryPort,
  PaginatedEquiposResult,
} from '@/equipos/domain/ports/equipo.repository.port';
import {
  Equipo,
  EquipoCreadoItem,
  EquipoDetail,
  EquipoEstadisticas,
  EquipoOptionItem,
} from '@/equipos/domain/entities/equipo.entity';
import { GetEquiposFilterDto } from '@/equipos/domain/dto/get-equipos-filter.dto';
import { GetEquipoOptionsFilterDto } from '@/equipos/domain/dto/get-equipo-options-filter.dto';
import { AsignacionEquipo } from '@/equipos/domain/enums/asignacion-equipo.enum';
import { EstadoEquipo } from '@/equipos/domain/enums/estado-equipo.enum';
import { CreateEquipoData } from '@/equipos/domain/dto/create-equipo-data.dto';
import { RegistrarInstalarComponenteData } from '@/equipos/domain/dto/registrar-instalar-componente-data.dto';
import { RegistrarEReemplazarComponenteData } from '@/equipos/domain/dto/registrar-reemplazar-componente-data.dto';
import { AsignarSoftwareStockData } from '@/equipos/domain/dto/asignar-software-stock-data.dto';
import { RegistrarYAsignarSoftwareData } from '@/equipos/domain/dto/registrar-asignar-software-data.dto';
import { ReemplazarSoftwareStockData } from '@/equipos/domain/dto/reemplazar-software-stock-data.dto';
import { RegistrarYReemplazarSoftwareData } from '@/equipos/domain/dto/registrar-reemplazar-software-data.dto';
import { EstadoHardware } from '@/hardware/domain/enums/estado-hardware.enum';
import {
  ComponenteHardwareNotFoundException,
  ComponenteNoDisponibleException,
  ComponenteNoInstaladoException,
  EquipoNotFoundException,
  LicenciaEspecificaDuplicadaException,
  NumeroSerieComponenteDuplicadoException,
  SoftwareAsignadoSalienteNotFoundException,
  SoftwareNotFoundException,
  SoftwareSalienteNoPerteneceEquipoException,
  SoftwareSinLicenciasDisponiblesException,
  TecnicoResponsableNoDisponibleException,
  TrabajadorEquipoNoDisponibleException,
} from '@/equipos/domain/exceptions/equipo.exceptions';
import { EquipoMapper } from './mappers/equipo.mapper';
import { Prisma, software_estado, tipo_licencia_enum } from '@prisma/client';

const INCLUDE_RESUMEN = {
  clientes: { select: { id_cliente: true, nombre_principal: true } },
  sucursales: { select: { id_sucursal: true, nombre_sucursal: true } },
  area: { select: { id_area: true, nombre_area: true } },
  usuarios: {
    select: { id_usuario: true, nombre: true, apellido: true, correo: true },
  },
} satisfies Prisma.equiposInclude;

const INCLUDE_DETALLE = {
  clientes: { select: { id_cliente: true, nombre_principal: true } },
  sucursales: {
    select: {
      id_sucursal: true,
      nombre_sucursal: true,
      direccion: true,
      encargado: true,
    },
  },
  area: { select: { id_area: true, nombre_area: true } },
  usuarios: {
    select: {
      id_usuario: true,
      nombre: true,
      apellido: true,
      correo: true,
      telefono: true,
    },
  },
  registro_hardware: {
    include: {
      hardware: true,
      tecnico_responsable: {
        select: { id_usuario: true, nombre: true, apellido: true },
      },
    },
    orderBy: { fecha_instalacion: 'desc' },
  },
  software_equipos: {
    include: {
      software: true,
    },
    orderBy: {
      fecha_instalacion: 'desc',
    },
  },
} satisfies Prisma.equiposInclude;

export type PrismaEquipoDetalleCompleto = Prisma.equiposGetPayload<{
  include: typeof INCLUDE_DETALLE;
}>;

@Injectable()
export class EquipoPrismaRepository implements EquipoRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    filters: GetEquiposFilterDto & { id_trabajador?: number },
  ): Promise<PaginatedEquiposResult> {
    const {
      page = 1,
      limit = 10,
      search,
      estado,
      asignacion,
      id_cliente,
      id_sucursal,
      id_area,
      id_trabajador,
    } = filters;

    const estadoFiltro =
      typeof estado === 'string' && estado.trim().length > 0
        ? (estado.trim() as EstadoEquipo)
        : undefined;

    const searchFiltro =
      typeof search === 'string' && search.trim().length > 0
        ? search.trim()
        : undefined;

    const filtroAsignacion: Prisma.equiposWhereInput['id_trabajador'] =
      id_trabajador !== undefined
        ? id_trabajador
        : asignacion
          ? asignacion === AsignacionEquipo.ASIGNADOS
            ? { not: null }
            : null
          : undefined;

    const where: Prisma.equiposWhereInput = {
      ...(id_cliente !== undefined && { id_cliente }),
      ...(id_sucursal !== undefined && { id_sucursal }),
      ...(id_area !== undefined && { id_area }),
      ...(filtroAsignacion !== undefined && {
        id_trabajador: filtroAsignacion,
      }),
      ...(estadoFiltro !== undefined && { estado: estadoFiltro }),
      ...(searchFiltro && {
        OR: [
          { nombre_equipo: { contains: searchFiltro } },
          { num_serie: { contains: searchFiltro } },
          { marca_modelo: { contains: searchFiltro } },
          {
            usuarios: {
              OR: [
                { nombre: { contains: searchFiltro } },
                { apellido: { contains: searchFiltro } },
              ],
            },
          },
        ],
      }),
    };

    const skip = (page - 1) * limit;

    const [entities, total] = await Promise.all([
      this.prisma.equipos.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: INCLUDE_RESUMEN,
      }),
      this.prisma.equipos.count({ where }),
    ]);

    return {
      data: entities.map(EquipoMapper.toListadoItem),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: number): Promise<Equipo | null> {
    const entity = await this.prisma.equipos.findUnique({
      where: { id_equipo: id },
    });
    if (!entity) return null;
    return EquipoMapper.toDomain(entity);
  }

  async findDetailById(id: number): Promise<EquipoDetail | null> {
    const entity = await this.prisma.equipos.findUnique({
      where: { id_equipo: id },
      include: INCLUDE_DETALLE,
    });
    if (!entity) return null;
    return EquipoMapper.toDetail(entity);
  }

  async create(data: CreateEquipoData): Promise<EquipoCreadoItem> {
    const created = await this.prisma.equipos.create({
      data: {
        nombre_equipo: data.nombre_equipo,
        num_serie: data.num_serie,
        tipo: data.tipo,
        marca_modelo: data.marca_modelo,
        estado: data.estado,
        id_cliente: data.id_cliente,
        id_sucursal: data.id_sucursal,
        id_area: data.id_area,
        id_trabajador: data.id_trabajador ?? null,
        is_active: data.is_active,
      },
      include: INCLUDE_RESUMEN,
    });
    return EquipoMapper.toCreadoItem(created);
  }

  // Alterna is_active y mantiene coherentes `estado` e `id_trabajador`:
  // - Desactivar (true -> false): estado "Retirado" y sin trabajador, porque un
  //   equipo retirado no puede seguir en custodia.
  // - Reactivar (false -> true): estado "En_Almacen" y sin trabajador (ya
  //   desvinculado al retirarlo), disponible para PATCH /equipos/:id/asignar.
  // Prisma no permite `SET is_active = NOT is_active` sin SQL crudo, así que se
  // lee el valor actual (solo esa columna) y se escribe el contrario junto con
  // el resto de columnas en un único UPDATE. `is_active` es nullable en el
  // schema y el mapper trata null como activo, por eso aquí también (null pasa
  // a desactivado). `updated_at` se fija a mano: la columna no se actualiza sola.
  async toggleEstado(id: number): Promise<Equipo> {
    const current = await this.prisma.equipos.findUnique({
      where: { id_equipo: id },
      select: { is_active: true },
    });
    if (!current) throw new EquipoNotFoundException();

    const seDesactiva = current.is_active ?? true;

    try {
      const updated = await this.prisma.equipos.update({
        where: { id_equipo: id },
        data: {
          is_active: !seDesactiva,
          estado: seDesactiva
            ? EstadoEquipo.RETIRADO
            : EstadoEquipo.EN_ALMACEN,
          id_trabajador: null,
          updated_at: new Date(),
        },
      });
      return EquipoMapper.toDomain(updated);
    } catch (error) {
      // P2025: el equipo se eliminó entre la lectura y la escritura.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new EquipoNotFoundException();
      }
      throw error;
    }
  }

  // Libera el equipo: sin custodio y en almacén.
  async release(id: number): Promise<void> {
    await this.updateAsignacion(id, {
      id_trabajador: null,
      estado: EstadoEquipo.EN_ALMACEN,
    });
  }

  // Asigna el equipo al trabajador indicado y lo deja activo. Las
  // observaciones solo se escriben si vienen informadas.
  async assign(
    id: number,
    idTrabajador: number,
    observaciones?: string,
  ): Promise<void> {
    await this.updateAsignacion(id, {
      id_trabajador: idTrabajador,
      estado: EstadoEquipo.ACTIVO,
      ...(observaciones !== undefined && { observaciones }),
    });
  }

  // Un único UPDATE (sin lectura previa, así no hay ventana de carrera).
  // `updated_at` se fija a mano: la columna no se actualiza sola.
  private async updateAsignacion(
    id: number,
    cambios: {
      id_trabajador: number | null;
      estado: EstadoEquipo;
      observaciones?: string;
    },
  ): Promise<void> {
    try {
      await this.prisma.equipos.update({
        where: { id_equipo: id },
        data: { ...cambios, updated_at: new Date() },
      });
    } catch (error) {
      throw this.translateAsignacionError(error);
    }
  }

  // - P2025: no existe el equipo a actualizar.
  // - P2003: viola una clave foránea; aquí solo puede ser el trabajador
  //   (fk_eqipos_trabajador), que no existe.
  private translateAsignacionError(error: unknown): unknown {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') return new EquipoNotFoundException();
      if (
        error.code === 'P2003' &&
        String(error.meta?.field_name ?? '').includes('trabajador')
      ) {
        return new TrabajadorEquipoNoDisponibleException();
      }
    }
    return error;
  }

  async existsByNumSerie(num_serie: string): Promise<boolean> {
    const count = await this.prisma.equipos.count({ where: { num_serie } });
    return count > 0;
  }

  async isEquipoOwnedByUsuario(
    idEquipo: number,
    idTrabajador: number,
  ): Promise<boolean> {
    const count = await this.prisma.equipos.count({
      where: {
        id_equipo: Number(idEquipo),
        id_trabajador: Number(idTrabajador),
      },
    });

    return count > 0;
  }

  // Monta un componente de stock. Todo ocurre en una transacción: si falla el
  // movimiento (p. ej. el técnico no existe) el hardware vuelve a "Disponible".
  async montarComponenteStock(
    idEquipo: number,
    idHardware: number,
    fechaInstalacion: Date,
    observaciones?: string,
    idTecnico?: number,
  ): Promise<void> {
    try {
      await this.prisma.$transaction(async (tx) => {
        await this.asegurarEquipoExiste(tx, idEquipo);
        await this.instalarDesdeStock(
          tx,
          idEquipo,
          idHardware,
          fechaInstalacion,
          observaciones,
          idTecnico,
        );
      });
    } catch (error) {
      throw this.translateComponenteError(error);
    }
  }

  // Registra un componente nuevo y lo instala. `hardware.numero_serie` no
  // tiene índice único en el schema, por eso la duplicidad se valida dentro de
  // la transacción (y P2002 se traduce igual por si el índice se agrega).
  async registrarEInstalarComponente(
    idEquipo: number,
    data: RegistrarInstalarComponenteData,
  ): Promise<void> {
    try {
      await this.prisma.$transaction(async (tx) => {
        await this.asegurarEquipoExiste(tx, idEquipo);
        await this.crearEInstalarComponente(tx, idEquipo, data);
      });
    } catch (error) {
      throw this.translateComponenteError(error);
    }
  }

  // Reemplazo con pieza de stock: retira el componente actual y monta el
  // componente disponible, todo en una transacción. El orden importa para
  // devolver siempre el primer error lógico (equipo, componente actual y, por
  // último, componente nuevo); cualquier fallo revierte también el retiro.
  async reemplazarComponenteStock(
    idEquipo: number,
    idHardwareActual: number,
    idHardwareNuevo: number,
    fechaReemplazo: Date,
    observaciones?: string,
    idTecnico?: number,
  ): Promise<void> {
    try {
      await this.prisma.$transaction(async (tx) => {
        await this.asegurarEquipoExiste(tx, idEquipo);
        await this.retirarComponenteActual(
          tx,
          idEquipo,
          idHardwareActual,
          fechaReemplazo,
          observaciones,
        );
        await this.instalarDesdeStock(
          tx,
          idEquipo,
          idHardwareNuevo,
          fechaReemplazo,
          observaciones,
          idTecnico,
        );
      });
    } catch (error) {
      throw this.translateComponenteError(error);
    }
  }

  // Reemplazo registrando la pieza nueva: retira el componente actual y crea
  // el nuevo ya instalado, todo en una transacción.
  async registrarEReemplazarComponente(
    idEquipo: number,
    idHardwareActual: number,
    data: RegistrarEReemplazarComponenteData,
  ): Promise<void> {
    try {
      await this.prisma.$transaction(async (tx) => {
        await this.asegurarEquipoExiste(tx, idEquipo);
        await this.retirarComponenteActual(
          tx,
          idEquipo,
          idHardwareActual,
          data.fechaReemplazo,
          data.observaciones,
        );
        await this.crearEInstalarComponente(tx, idEquipo, {
          tipoComponente: data.tipoComponente,
          marcaModelo: data.marcaModelo,
          numeroSerie: data.numeroSerie,
          proveedor: data.proveedor,
          fechaCompra: data.fechaCompra,
          urlFactura: data.urlFactura,
          fechaInstalacion: data.fechaReemplazo,
          observaciones: data.observaciones,
          idTecnico: data.idTecnico,
        });
      });
    } catch (error) {
      throw this.translateComponenteError(error);
    }
  }

  async findSoftwareClienteById(
    idSoftware: number,
  ): Promise<{ id_cliente: number | null } | null> {
    return this.prisma.software.findUnique({
      where: { id_software: idSoftware },
      select: { id_cliente: true },
    });
  }

  async findSoftwareEquipoById(
    idSoftwareEquipos: number,
  ): Promise<{ id_equipo: number; is_active: boolean } | null> {
    const asignacion = await this.prisma.software_equipos.findUnique({
      where: { id_software_equipos: idSoftwareEquipos },
      select: { id_equipo: true, is_active: true },
    });
    if (!asignacion) return null;
    return {
      id_equipo: asignacion.id_equipo,
      is_active: asignacion.is_active ?? false,
    };
  }

  // Asigna una licencia en stock al equipo. Todo ocurre en una transacción: si
  // falla la creación de la asignación (p. ej. el equipo se borra a mitad de
  // camino) el contador licencias_usadas no queda incrementado.
  async asignarSoftwareStock(
    idEquipo: number,
    data: AsignarSoftwareStockData,
  ): Promise<void> {
    try {
      await this.prisma.$transaction(async (tx) => {
        await this.asegurarEquipoExiste(tx, idEquipo);
        await this.reservarCupoSoftware(tx, data.idSoftware);
        await this.asegurarLicenciaNoDuplicada(tx, data.licenciaEspecifica);

        const software = await tx.software.findUnique({
          where: { id_software: data.idSoftware },
          select: { fecha_caducidad: true },
        });
        if (!software) throw new SoftwareNotFoundException();

        await tx.software_equipos.create({
          data: {
            id_software: data.idSoftware,
            id_equipo: idEquipo,
            licencia_especifica: data.licenciaEspecifica,
            fecha_instalacion: new Date(),
            fecha_vencimiento: software.fecha_caducidad,
            observaciones: data.observaciones ?? null,
            is_active: true,
          },
        });
      });
    } catch (error) {
      throw this.translateSoftwareError(error);
    }
  }

  // Registra un software nuevo (licencia individual: cupo 1, ya consumido) y
  // lo asigna al equipo. Hereda cliente y sucursal del equipo. Todo ocurre en
  // una transacción: si falla la asignación no queda el software huérfano.
  async registrarYAsignarSoftware(
    idEquipo: number,
    data: RegistrarYAsignarSoftwareData,
  ): Promise<void> {
    try {
      await this.prisma.$transaction(async (tx) => {
        const equipo = await tx.equipos.findUnique({
          where: { id_equipo: idEquipo },
          select: { id_cliente: true, id_sucursal: true },
        });
        if (!equipo) throw new EquipoNotFoundException();

        await this.asegurarLicenciaNoDuplicada(tx, data.licenciaEspecifica);

        const software = await tx.software.create({
          data: {
            id_cliente: equipo.id_cliente,
            id_sucursal: equipo.id_sucursal,
            nombre_software: data.nombreSoftware,
            proveedor: data.proveedor,
            tipo_licencia: tipo_licencia_enum.Monousuario_OEM,
            limite_equipos: 1,
            licencias_usadas: 1,
            url_factura: data.urlFactura ?? null,
            fecha_caducidad: data.fechaVencimiento ?? null,
            estado: software_estado.Activo,
            is_active: true,
          },
          select: { id_software: true },
        });

        await tx.software_equipos.create({
          data: {
            id_software: software.id_software,
            id_equipo: idEquipo,
            licencia_especifica: data.licenciaEspecifica,
            correo_asociado: data.correoAsociado ?? null,
            password_enc: data.passwordEnc ?? null,
            fecha_instalacion: data.fechaInstalacion,
            fecha_vencimiento: data.fechaVencimiento ?? null,
            observaciones: data.observaciones ?? null,
            is_active: true,
          },
        });
      });
    } catch (error) {
      throw this.translateSoftwareError(error);
    }
  }

  // Reemplaza una licencia por otra de stock. Todo ocurre en una transacción:
  // si falla la reserva del cupo nuevo o la creación de la asignación, la
  // licencia saliente sigue activa y los contadores no cambian.
  async reemplazarSoftwareStock(
    idEquipo: number,
    idSoftwareEquiposSaliente: number,
    data: ReemplazarSoftwareStockData,
  ): Promise<void> {
    try {
      await this.prisma.$transaction(async (tx) => {
        await this.asegurarEquipoExiste(tx, idEquipo);
        await this.retirarAsignacionSoftware(
          tx,
          idEquipo,
          idSoftwareEquiposSaliente,
        );
        await this.reservarCupoSoftware(tx, data.idSoftware);
        await this.asegurarLicenciaNoDuplicada(tx, data.licenciaEspecifica);

        const software = await tx.software.findUnique({
          where: { id_software: data.idSoftware },
          select: { fecha_caducidad: true },
        });
        if (!software) throw new SoftwareNotFoundException();

        await tx.software_equipos.create({
          data: {
            id_software: data.idSoftware,
            id_equipo: idEquipo,
            licencia_especifica: data.licenciaEspecifica,
            fecha_instalacion: data.fechaInstalacion,
            fecha_vencimiento: software.fecha_caducidad,
            observaciones: data.motivoCambio,
            is_active: true,
          },
        });
      });
    } catch (error) {
      throw this.translateSoftwareError(error);
    }
  }

  // Reemplaza una licencia por un software nuevo (licencia individual: cupo 1,
  // ya consumido). Hereda cliente y sucursal del equipo. Todo ocurre en una
  // transacción: si falla la creación no queda el software huérfano ni la
  // licencia saliente retirada.
  async registrarYReemplazarSoftware(
    idEquipo: number,
    idSoftwareEquiposSaliente: number,
    data: RegistrarYReemplazarSoftwareData,
  ): Promise<void> {
    try {
      await this.prisma.$transaction(async (tx) => {
        const equipo = await tx.equipos.findUnique({
          where: { id_equipo: idEquipo },
          select: { id_cliente: true, id_sucursal: true },
        });
        if (!equipo) throw new EquipoNotFoundException();

        await this.retirarAsignacionSoftware(
          tx,
          idEquipo,
          idSoftwareEquiposSaliente,
        );
        await this.asegurarLicenciaNoDuplicada(tx, data.licenciaEspecifica);

        const software = await tx.software.create({
          data: {
            id_cliente: equipo.id_cliente,
            id_sucursal: equipo.id_sucursal,
            nombre_software: data.nombreSoftware,
            categoria: data.categoria,
            tipo_licencia: data.tipoLicencia,
            proveedor: data.proveedor,
            limite_equipos: 1,
            licencias_usadas: 1,
            fecha_caducidad: data.fechaVencimiento ?? null,
            estado: software_estado.Activo,
            is_active: true,
          },
          select: { id_software: true },
        });

        await tx.software_equipos.create({
          data: {
            id_software: software.id_software,
            id_equipo: idEquipo,
            licencia_especifica: data.licenciaEspecifica,
            correo_asociado: data.correoAsociado ?? null,
            password_enc: data.passwordEnc ?? null,
            fecha_instalacion: data.fechaInstalacion,
            fecha_vencimiento: data.fechaVencimiento ?? null,
            observaciones: data.motivoCambio,
            is_active: true,
          },
        });
      });
    } catch (error) {
      throw this.translateSoftwareError(error);
    }
  }

  private async asegurarEquipoExiste(
    tx: Prisma.TransactionClient,
    idEquipo: number,
  ): Promise<void> {
    const existe = await tx.equipos.count({ where: { id_equipo: idEquipo } });
    if (!existe) throw new EquipoNotFoundException();
  }

  // Instala en el equipo un componente en stock con reserva atómica: solo se
  // instala si sigue Disponible y sin equipo, así dos operaciones simultáneas
  // no pueden tomar la misma pieza. Debe llamarse dentro de una transacción.
  private async instalarDesdeStock(
    tx: Prisma.TransactionClient,
    idEquipo: number,
    idHardware: number,
    fechaInstalacion: Date,
    observaciones?: string,
    idTecnico?: number,
  ): Promise<void> {
    const { count } = await tx.hardware.updateMany({
      where: {
        id_hardware: idHardware,
        estado: EstadoHardware.DISPONIBLE,
        id_equipo_actual: null,
      },
      data: {
        estado: EstadoHardware.INSTALADO,
        id_equipo_actual: idEquipo,
        updated_at: new Date(),
      },
    });

    if (count === 0) {
      // No se reservó: o no existe o no estaba disponible.
      const existe = await tx.hardware.count({
        where: { id_hardware: idHardware },
      });
      throw existe
        ? new ComponenteNoDisponibleException()
        : new ComponenteHardwareNotFoundException();
    }

    await tx.registro_hardware.create({
      data: {
        id_equipo: idEquipo,
        id_hardware: idHardware,
        is_actual: true,
        fecha_instalacion: fechaInstalacion,
        motivo_instalacion: observaciones ?? null,
        id_tecnico_resp: idTecnico ?? null,
      },
    });
  }

  // Crea un componente nuevo ya instalado en el equipo, con su movimiento
  // actual. Debe llamarse dentro de una transacción.
  private async crearEInstalarComponente(
    tx: Prisma.TransactionClient,
    idEquipo: number,
    data: RegistrarInstalarComponenteData,
  ): Promise<void> {
    const duplicado = await tx.hardware.count({
      where: { numero_serie: data.numeroSerie },
    });
    if (duplicado > 0) throw new NumeroSerieComponenteDuplicadoException();

    const nuevo = await tx.hardware.create({
      data: {
        tipo_componente: data.tipoComponente,
        marca_modelo: data.marcaModelo,
        numero_serie: data.numeroSerie,
        proveedor: data.proveedor ?? null,
        fecha_compra: data.fechaCompra ?? null,
        url_factura: data.urlFactura ?? null,
        estado: EstadoHardware.INSTALADO,
        id_equipo_actual: idEquipo,
      },
      select: { id_hardware: true },
    });

    await tx.registro_hardware.create({
      data: {
        id_equipo: idEquipo,
        id_hardware: nuevo.id_hardware,
        is_actual: true,
        fecha_instalacion: data.fechaInstalacion,
        motivo_instalacion: data.observaciones ?? null,
        id_tecnico_resp: data.idTecnico ?? null,
      },
    });
  }

  // Retira del equipo el componente actual: pasa a "Baja / Descarte", queda
  // sin equipo y se cierra su movimiento activo. La baja es condicional a que
  // siga instalado en este equipo (updateMany), de modo que sirve a la vez de
  // verificación y de bloqueo frente a retiros concurrentes. Si el componente
  // no existe o está instalado en otro equipo se lanza
  // ComponenteNoInstaladoException. Si por datos previos inconsistentes no
  // hubiera movimiento activo que cerrar, no se falla: la baja ya dejó el
  // componente sin equipo, que es el estado buscado. Debe llamarse dentro de
  // una transacción.
  private async retirarComponenteActual(
    tx: Prisma.TransactionClient,
    idEquipo: number,
    idHardwareActual: number,
    fechaRetiro: Date,
    motivoRetiro?: string,
  ): Promise<void> {
    const { count } = await tx.hardware.updateMany({
      where: { id_hardware: idHardwareActual, id_equipo_actual: idEquipo },
      data: {
        estado: EstadoHardware.BAJA,
        id_equipo_actual: null,
        updated_at: new Date(),
      },
    });
    if (count === 0) throw new ComponenteNoInstaladoException();

    await tx.registro_hardware.updateMany({
      where: {
        id_equipo: idEquipo,
        id_hardware: idHardwareActual,
        is_actual: true,
      },
      data: {
        is_actual: false,
        fecha_retiro: fechaRetiro,
        motivo_retiro: motivoRetiro ?? null,
        updated_at: new Date(),
      },
    });
  }

  // Traduce los errores de Prisma del montaje y reemplazo de componentes. Las
  // operaciones usan create/updateMany/count (nunca update por clave única),
  // así que P2025 no se produce; los borrados concurrentes llegan como P2003 y se distinguen
  // por el nombre de la FK (fk_rh_tecnico, fk_rh_equipo, fk_hw_equipo_actual,
  // fk_rh_hardware).
  // - P2002: número de serie duplicado (si existe índice único).
  // - P2003: el técnico, el equipo o el hardware dejó de existir.
  private translateComponenteError(error: unknown): unknown {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        return new NumeroSerieComponenteDuplicadoException();
      }
      if (error.code === 'P2003') {
        const fk = String(error.meta?.field_name ?? '');
        if (fk.includes('tecnico')) {
          return new TecnicoResponsableNoDisponibleException();
        }
        if (fk.includes('equipo')) return new EquipoNotFoundException();
        if (fk.includes('hardware')) {
          return new ComponenteHardwareNotFoundException();
        }
      }
    }
    return error;
  }

  // Reserva un cupo del software con una sola escritura condicional: solo suma
  // si sigue activo (is_active y estado "Activo") y con cupo
  // (licencias_usadas < limite_equipos), así dos asignaciones simultáneas no
  // pueden sobrepasar el límite. Si no se reservó se distingue el motivo: el
  // software no existe/no está activo (404) o está activo pero sin cupo (409).
  // Debe llamarse dentro de una transacción.
  private async reservarCupoSoftware(
    tx: Prisma.TransactionClient,
    idSoftware: number,
  ): Promise<void> {
    const activo = {
      id_software: idSoftware,
      is_active: true,
      estado: software_estado.Activo,
    } satisfies Prisma.softwareWhereInput;

    const { count } = await tx.software.updateMany({
      where: {
        ...activo,
        licencias_usadas: { lt: tx.software.fields.limite_equipos },
      },
      data: { licencias_usadas: { increment: 1 }, updated_at: new Date() },
    });
    if (count > 0) return;

    const existeActivo = await tx.software.count({ where: activo });
    throw existeActivo
      ? new SoftwareSinLicenciasDisponiblesException()
      : new SoftwareNotFoundException();
  }

  // Retira la asignación de software saliente de un equipo: is_active = false
  // y libera un cupo del software (licencias_usadas - 1, sin bajar de 0). El
  // retiro es condicional a que la asignación siga activa en este equipo
  // (updateMany), de modo que sirve a la vez de verificación y de bloqueo
  // frente a retiros concurrentes. Si no se retiró se distingue el motivo: la
  // asignación está en otro equipo (400) o no existe / ya no está activa
  // (404). Debe llamarse dentro de una transacción.
  private async retirarAsignacionSoftware(
    tx: Prisma.TransactionClient,
    idEquipo: number,
    idSoftwareEquipos: number,
  ): Promise<void> {
    const saliente = await tx.software_equipos.findUnique({
      where: { id_software_equipos: idSoftwareEquipos },
      select: { id_software: true, id_equipo: true, is_active: true },
    });
    if (!saliente) throw new SoftwareAsignadoSalienteNotFoundException();
    if (saliente.id_equipo !== idEquipo) {
      throw new SoftwareSalienteNoPerteneceEquipoException();
    }

    const { count } = await tx.software_equipos.updateMany({
      where: {
        id_software_equipos: idSoftwareEquipos,
        id_equipo: idEquipo,
        is_active: true,
      },
      data: { is_active: false, updated_at: new Date() },
    });
    if (count === 0) throw new SoftwareAsignadoSalienteNotFoundException();

    await tx.software.updateMany({
      where: { id_software: saliente.id_software, licencias_usadas: { gt: 0 } },
      data: { licencias_usadas: { decrement: 1 }, updated_at: new Date() },
    });
  }

  // Una licencia específica (clave) no puede estar asignada de forma activa a
  // más de un equipo. software_equipos no tiene índice único sobre
  // licencia_especifica, por eso se valida aquí. Debe llamarse dentro de una
  // transacción.
  private async asegurarLicenciaNoDuplicada(
    tx: Prisma.TransactionClient,
    licenciaEspecifica: string,
  ): Promise<void> {
    const duplicada = await tx.software_equipos.count({
      where: { licencia_especifica: licenciaEspecifica, is_active: true },
    });
    if (duplicada > 0) throw new LicenciaEspecificaDuplicadaException();
  }

  // Traduce los errores de Prisma de la asignación de software. Las
  // operaciones usan create/updateMany/count, así que P2025 no se produce; un
  // borrado concurrente del equipo o del software llega como P2003 y se
  // distingue por el nombre de la FK (fk_se_equipos, fk_se_software).
  private translateSoftwareError(error: unknown): unknown {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2003'
    ) {
      const fk = String(error.meta?.field_name ?? '');
      if (fk.includes('fk_se_equipos')) return new EquipoNotFoundException();
      if (fk.includes('fk_se_software')) return new SoftwareNotFoundException();
    }
    return error;
  }

  // Opciones para selectores: solo equipos activos (los dados de baja no se
  // listan), filtros opcionales combinables y solo las columnas necesarias.
  // En MySQL `contains` ya ignora mayúsculas según la collation.
  async getEquipoOptions(
    filters: GetEquipoOptionsFilterDto & { id_trabajador?: number } = {},
  ): Promise<EquipoOptionItem[]> {
    const {
      id_cliente,
      id_sucursal,
      id_area,
      id_trabajador,
      estado,
      search,
    } = filters;

    const where: Prisma.equiposWhereInput = {
      is_active: true,
      ...(id_cliente !== undefined && { id_cliente }),
      ...(id_sucursal !== undefined && { id_sucursal }),
      ...(id_area !== undefined && { id_area }),
      ...(id_trabajador !== undefined && { id_trabajador }),
      ...(estado && { estado }),
      ...(search && {
        OR: [
          { nombre_equipo: { contains: search } },
          { num_serie: { contains: search } },
          { marca_modelo: { contains: search } },
        ],
      }),
    };

    const equipos = await this.prisma.equipos.findMany({
      where,
      select: {
        id_equipo: true,
        nombre_equipo: true,
        num_serie: true,
        tipo: true,
        marca_modelo: true,
        estado: true,
      },
      // id_equipo desempata nombres repetidos (o sin nombre) para que el
      // orden sea estable.
      orderBy: [{ nombre_equipo: 'asc' }, { id_equipo: 'asc' }],
    });

    return equipos.map(EquipoMapper.toOptionItem);
  }

  // KPI del inventario: solo equipos activos. Las tres consultas son
  // independientes y se ejecutan en paralelo.
  async getEstadisticas(): Promise<EquipoEstadisticas> {
    const [total_equipos, asignados, sin_asignar] = await Promise.all([
      this.prisma.equipos.count({ where: { is_active: true } }),
      this.prisma.equipos.count({
        where: { is_active: true, id_trabajador: { not: null } },
      }),
      this.prisma.equipos.count({
        where: { is_active: true, id_trabajador: null },
      }),
    ]);

    return { total_equipos, asignados, sin_asignar };
  }
}
