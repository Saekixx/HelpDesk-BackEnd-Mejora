import {
  Equipo,
  EquipoCreadoItem,
  EquipoDetail,
  EquipoEstadisticas,
  EquipoListadoItem,
  EquipoOptionItem,
} from '../entities/equipo.entity';
import { GetEquiposFilterDto } from '../dto/get-equipos-filter.dto';
import { GetEquipoOptionsFilterDto } from '../dto/get-equipo-options-filter.dto';
import { CreateEquipoData } from '../dto/create-equipo-data.dto';
import { RegistrarInstalarComponenteData } from '../dto/registrar-instalar-componente-data.dto';
import { RegistrarEReemplazarComponenteData } from '../dto/registrar-reemplazar-componente-data.dto';
import { AsignarSoftwareStockData } from '../dto/asignar-software-stock-data.dto';
import { RegistrarYAsignarSoftwareData } from '../dto/registrar-asignar-software-data.dto';
import { ReemplazarSoftwareStockData } from '../dto/reemplazar-software-stock-data.dto';
import { RegistrarYReemplazarSoftwareData } from '../dto/registrar-reemplazar-software-data.dto';

export const EQUIPO_REPOSITORY = 'EQUIPO_REPOSITORY';

// Resultado paginado para el listado de equipos
export interface PaginatedEquiposResult {
  data: EquipoListadoItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface EquipoRepositoryPort {
  // Listado con búsqueda, filtro por cliente/sucursal/estado y paginación
  findAll(filters: GetEquiposFilterDto): Promise<PaginatedEquiposResult>;

  findById(id: number): Promise<Equipo | null>;

  // Usado exclusivamente por GET /equipos/:id. Incluye cliente, sucursal, área,
  // trabajador, los componentes de registro_hardware y el software
  // instalado.
  findDetailById(id: number): Promise<EquipoDetail | null>;

  // Opciones ligeras para selectores (GET /equipos/options): solo equipos
  // activos, con filtros opcionales por cliente, sucursal, área, estado,
  // trabajador y búsqueda parcial, ordenados por nombre.
  getEquipoOptions(
    filters?: GetEquipoOptionsFilterDto & { id_trabajador?: number },
  ): Promise<EquipoOptionItem[]>;

  // Conteos de equipos activos para las tarjetas KPI del inventario
  // (GET /equipos/estadisticas): total, asignados y sin asignar. No recibe
  // filtros.
  getEstadisticas(): Promise<EquipoEstadisticas>;

  // Devuelve el equipo registrado con su ubicación y trabajador.
  create(data: CreateEquipoData): Promise<EquipoCreadoItem>;

  // Alterna el estado lógico del equipo (PATCH /equipos/:id/estado) y deja
  // coherentes is_active, estado e id_trabajador en una sola escritura:
  // - Si está activo lo desactiva: is_active = false, estado = "Retirado" e
  //   id_trabajador = null (un equipo retirado no puede seguir en custodia).
  // - Si está desactivado lo reactiva: is_active = true, estado = "En_Almacen"
  //   e id_trabajador = null, disponible para una nueva asignación.
  // Devuelve el equipo ya actualizado y lanza EquipoNotFoundException si el
  // equipo no existe.
  toggleEstado(id: number): Promise<Equipo>;

  // Libera el equipo: desvincula al trabajador custodio (id_trabajador = null)
  // y lo deja "En_Almacen". Lanza EquipoNotFoundException si el equipo no
  // existe. Solo persiste el cambio: las reglas de negocio (p. ej. qué estados
  // admiten liberar) se validan en el caso de uso.
  release(id: number): Promise<void>;

  // Asigna el equipo a un trabajador (id_trabajador) y lo deja "Activo".
  // `observaciones` solo se guarda si viene informada; si se omite, las
  // observaciones actuales del equipo no se tocan. Lanza
  // EquipoNotFoundException si el equipo no existe y
  // TrabajadorEquipoNoDisponibleException si el trabajador no existe. Las
  // demás reglas (trabajador activo y del mismo cliente, equipo activo) se
  // validan en el caso de uso.
  assign(
    id: number,
    idTrabajador: number,
    observaciones?: string,
  ): Promise<void>;

  existsByNumSerie(num_serie: string): Promise<boolean>;

  // Verifica si un equipo pertenece a un usuario
  isEquipoOwnedByUsuario(idEquipo: number, idUsuario: number): Promise<boolean>;

  // Monta en el equipo un componente que está en stock
  // (POST /equipos/:id/componentes/montar-stock). En una sola transacción pasa
  // el hardware de "Disponible" a "Instalado" (id_equipo_actual = idEquipo) y
  // crea su movimiento actual en registro_hardware (fecha de instalación,
  // observaciones como motivo y, si se informa, el técnico responsable). La
  // reserva del componente es atómica: si otra operación lo toma primero, se
  // lanza ComponenteNoDisponibleException y no se escribe nada.
  // Lanza:
  // - EquipoNotFoundException: el equipo no existe.
  // - ComponenteHardwareNotFoundException: el componente no existe.
  // - ComponenteNoDisponibleException: el componente no está "Disponible" o ya
  //   tiene un equipo asignado.
  // - TecnicoResponsableNoDisponibleException: el técnico informado no existe.
  // Solo persiste: reglas como que el equipo esté activo se validan en el
  // caso de uso.
  montarComponenteStock(
    idEquipo: number,
    idHardware: number,
    fechaInstalacion: Date,
    observaciones?: string,
    idTecnico?: number,
  ): Promise<void>;

  // Registra un componente nuevo y lo deja instalado en el equipo
  // (POST /equipos/:id/componentes/registrar-instalar). En una sola
  // transacción crea el hardware (estado "Instalado", id_equipo_actual =
  // idEquipo) y su movimiento actual en registro_hardware; si algo falla no
  // queda ni el componente ni el movimiento.
  // Lanza:
  // - EquipoNotFoundException: el equipo no existe.
  // - NumeroSerieComponenteDuplicadoException: ya existe un componente con ese
  //   número de serie.
  // - TecnicoResponsableNoDisponibleException: el técnico informado no existe.
  // Solo persiste: reglas como que el equipo esté activo se validan en el
  // caso de uso.
  registrarEInstalarComponente(
    idEquipo: number,
    data: RegistrarInstalarComponenteData,
  ): Promise<void>;

  // Reemplaza un componente instalado por otro que está en stock
  // (POST /equipos/:id/componentes/:idHardwareActual/reemplazar-stock). En una
  // sola transacción:
  // - El componente actual pasa a "Baja / Descarte", queda sin equipo y su
  //   movimiento activo en registro_hardware se cierra (is_actual = false,
  //   fecha_retiro = fechaReemplazo, motivo_retiro = observaciones).
  // - El componente nuevo pasa de "Disponible" a "Instalado"
  //   (id_equipo_actual = idEquipo) y se crea su movimiento actual (fecha de
  //   instalación = fechaReemplazo, observaciones como motivo y, si se informa,
  //   el técnico responsable).
  // Si algo falla no se escribe nada: el componente actual sigue instalado.
  // Lanza:
  // - EquipoNotFoundException: el equipo no existe.
  // - ComponenteNoInstaladoException: el componente actual no existe o no está
  //   instalado en este equipo.
  // - ComponenteHardwareNotFoundException: el componente nuevo no existe.
  // - ComponenteNoDisponibleException: el componente nuevo no está
  //   "Disponible", ya tiene un equipo asignado o es el mismo componente que
  //   se retira.
  // - TecnicoResponsableNoDisponibleException: el técnico informado no existe.
  // Solo persiste: reglas como que el equipo esté activo se validan en el
  // caso de uso.
  reemplazarComponenteStock(
    idEquipo: number,
    idHardwareActual: number,
    idHardwareNuevo: number,
    fechaReemplazo: Date,
    observaciones?: string,
    idTecnico?: number,
  ): Promise<void>;

  // Reemplaza un componente instalado por uno nuevo que se registra en el
  // mismo acto (POST /equipos/:id/componentes/:idHardwareActual/
  // registrar-reemplazar). En una sola transacción retira el componente actual
  // (igual que reemplazarComponenteStock) y crea el hardware nuevo (estado
  // "Instalado", id_equipo_actual = idEquipo) con su movimiento actual.
  // Si algo falla no queda ni el componente nuevo ni cambios en el actual.
  // Lanza:
  // - EquipoNotFoundException: el equipo no existe.
  // - ComponenteNoInstaladoException: el componente actual no existe o no está
  //   instalado en este equipo.
  // - NumeroSerieComponenteDuplicadoException: ya existe un componente con ese
  //   número de serie.
  // - TecnicoResponsableNoDisponibleException: el técnico informado no existe.
  // Solo persiste: reglas como que el equipo esté activo se validan en el
  // caso de uso.
  registrarEReemplazarComponente(
    idEquipo: number,
    idHardwareActual: number,
    data: RegistrarEReemplazarComponenteData,
  ): Promise<void>;

  // Devuelve el cliente dueño del software (null si el software no tiene
  // cliente) o null si el software no existe. Solo lectura: lo usa el caso de
  // uso para validar la pertenencia al mismo cliente del equipo antes de
  // asignar desde stock; la disponibilidad real (activo y con cupo) la
  // valida el repositorio dentro de la transacción.
  findSoftwareClienteById(
    idSoftware: number,
  ): Promise<{ id_cliente: number | null } | null>;

  // Asigna al equipo una licencia de software que está en stock
  // (POST /equipos/:id/software/asignar-stock). En una sola transacción:
  // - Reserva un cupo del software de forma atómica (licencias_usadas + 1)
  //   solo si sigue activo (is_active y estado "Activo") y con cupo
  //   (licencias_usadas < limite_equipos), de modo que dos asignaciones
  //   simultáneas no puedan sobrepasar el límite.
  // - Crea la asignación en software_equipos con la licencia específica, las
  //   observaciones, la fecha de vencimiento heredada de fecha_caducidad del
  //   software y la fecha de instalación actual. El software no tiene correo,
  //   por lo que correo_asociado queda vacío.
  // Si algo falla no se escribe nada: el contador no se incrementa.
  // Lanza:
  // - EquipoNotFoundException: el equipo no existe.
  // - SoftwareNotFoundException: el software no existe o no está activo.
  // - SoftwareSinLicenciasDisponiblesException: no quedan cupos.
  // - LicenciaEspecificaDuplicadaException: la licencia específica ya está
  //   asignada de forma activa.
  // `idTecnico` forma parte del contrato, pero software_equipos no tiene
  // columna para el técnico, por lo que no se persiste. Solo persiste: reglas
  // como que el equipo esté activo o que software y equipo sean del mismo
  // cliente se validan en el caso de uso.
  asignarSoftwareStock(
    idEquipo: number,
    data: AsignarSoftwareStockData,
  ): Promise<void>;

  // Registra un software nuevo y lo asigna al equipo
  // (POST /equipos/:id/software/registrar-asignar). En una sola transacción
  // crea el software (limite_equipos = 1, licencias_usadas = 1, estado
  // "Activo", con el cliente y la sucursal del equipo) y su asignación en
  // software_equipos (licencia específica, credenciales ya cifradas, fechas de
  // instalación/vencimiento y observaciones); si algo falla no queda ni el
  // software ni la asignación.
  // Lanza:
  // - EquipoNotFoundException: el equipo no existe.
  // - LicenciaEspecificaDuplicadaException: la licencia específica ya está
  //   asignada de forma activa.
  // `idTecnico` forma parte del contrato, pero software_equipos no tiene
  // columna para el técnico, por lo que no se persiste. Solo persiste: reglas
  // como que el equipo esté activo se validan en el caso de uso.
  registrarYAsignarSoftware(
    idEquipo: number,
    data: RegistrarYAsignarSoftwareData,
  ): Promise<void>;

  // Devuelve el equipo al que pertenece una asignación de software
  // (software_equipos) y si sigue activa, o null si la asignación no existe.
  // Solo lectura: lo usan los casos de uso de reemplazo para validar que la
  // licencia saliente pertenece al equipo antes de delegar; la escritura
  // condicional que la retira es atómica y la hace el repositorio dentro de
  // la transacción.
  findSoftwareEquipoById(
    idSoftwareEquipos: number,
  ): Promise<{ id_equipo: number; is_active: boolean } | null>;

  // Reemplaza una licencia instalada en el equipo por otra de un software que
  // está en stock
  // (POST /equipos/:id/software/:idSoftwareEquipos/reemplazar-stock). En una
  // sola transacción:
  // - La asignación saliente se retira (is_active = false) con una escritura
  //   condicional a que siga activa en este equipo, así dos reemplazos
  //   simultáneos no pueden retirarla dos veces. Se libera su cupo
  //   (licencias_usadas - 1, sin bajar de 0).
  // - Se reserva un cupo del software nuevo de forma atómica (activo y con
  //   licencias_usadas < limite_equipos). La liberación va antes, de modo que
  //   cambiar la clave dentro de un mismo software con el cupo lleno funciona.
  // - Se crea la nueva asignación en software_equipos con la licencia
  //   específica, el motivo del cambio como observaciones, la fecha de
  //   vencimiento heredada de fecha_caducidad del software y la fecha de
  //   instalación informada.
  // Si algo falla no se escribe nada: la licencia saliente sigue activa.
  // Lanza:
  // - EquipoNotFoundException: el equipo no existe.
  // - SoftwareAsignadoSalienteNotFoundException: la asignación saliente no
  //   existe o ya no está activa.
  // - SoftwareSalienteNoPerteneceEquipoException: la asignación saliente está
  //   instalada en otro equipo.
  // - SoftwareNotFoundException: el software nuevo no existe o no está activo.
  // - SoftwareSinLicenciasDisponiblesException: no quedan cupos.
  // - LicenciaEspecificaDuplicadaException: la licencia específica ya está
  //   asignada de forma activa.
  // `idTecnico` forma parte del contrato, pero software_equipos no tiene
  // columna para el técnico, por lo que no se persiste. Solo persiste: reglas
  // como que el equipo esté activo o que software y equipo sean del mismo
  // cliente se validan en el caso de uso.
  reemplazarSoftwareStock(
    idEquipo: number,
    idSoftwareEquiposSaliente: number,
    data: ReemplazarSoftwareStockData,
  ): Promise<void>;

  // Reemplaza una licencia instalada en el equipo por un software nuevo que se
  // registra en el mismo acto
  // (POST /equipos/:id/software/:idSoftwareEquipos/registrar-reemplazar). En
  // una sola transacción retira la asignación saliente (igual que
  // reemplazarSoftwareStock), crea el software (limite_equipos = 1,
  // licencias_usadas = 1, estado "Activo", con el cliente y la sucursal del
  // equipo) y su asignación en software_equipos (licencia específica,
  // credenciales ya cifradas, fechas y motivo del cambio como observaciones).
  // Si algo falla no queda ni el software nuevo ni cambios en la licencia
  // saliente.
  // Lanza:
  // - EquipoNotFoundException: el equipo no existe.
  // - SoftwareAsignadoSalienteNotFoundException: la asignación saliente no
  //   existe o ya no está activa.
  // - SoftwareSalienteNoPerteneceEquipoException: la asignación saliente está
  //   instalada en otro equipo.
  // - LicenciaEspecificaDuplicadaException: la licencia específica ya está
  //   asignada de forma activa.
  // `idTecnico` forma parte del contrato, pero software_equipos no tiene
  // columna para el técnico, por lo que no se persiste. Solo persiste: reglas
  // como que el equipo esté activo se validan en el caso de uso.
  registrarYReemplazarSoftware(
    idEquipo: number,
    idSoftwareEquiposSaliente: number,
    data: RegistrarYReemplazarSoftwareData,
  ): Promise<void>;
}
