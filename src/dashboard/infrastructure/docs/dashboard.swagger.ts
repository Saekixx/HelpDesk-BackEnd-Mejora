// src/dashboard/infrastructure/docs/dashboard.swagger.ts
import { applyDecorators, HttpStatus, Type } from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiTags,
  ApiExtraModels,
  getSchemaPath,
} from '@nestjs/swagger';
import { SoporteRemotoKpisResponseDto } from '../dtos/soporte-remoto-kpis-response.dto';
import { SoporteColaTicketResponseDto } from '../dtos/soporte-cola-ticket-response.dto';
import { SoporteDerivacionInSituResponseDto } from '../dtos/soporte-derivacion-insitu-response.dto';
import {
  SoporteFlujoDiaResponseDto,
  SoporteFlujoSemanalResponseDto,
} from '../dtos/soporte-flujo-semanal-response.dto';
import { SoporteInsituKpisResponseDto } from '../dtos/soporte-insitu-kpis-response.dto';
import { SoporteInsituColaCitaResponseDto } from '../dtos/soporte-insitu-cola-cita-response.dto';
import {
  SoporteInsituFlujoDiaResponseDto,
  SoporteInsituFlujoSemanalResponseDto,
} from '../dtos/soporte-insitu-flujo-semanal-response.dto';

export function ApiGetAdminDashboardDocs() {
  return applyDecorators(
    ApiTags('Dashboard Administrador'),
    ApiBearerAuth(),
    ApiOperation({
      summary: 'Obtener métricas consolidadas del Dashboard para Administrador',
      description:
        'Retorna todas las métricas operativas del sistema en una sola consulta: tarjetas KPI (tickets en progreso, citas del día, clientes y equipos), top de incidencias por cliente, citas programadas para hoy, volumen semanal de requerimientos y alertas de licencias próximas a vencer.',
    }),
    ApiResponse({
      status: 200,
      description: 'Métricas consolidadas obtenidas correctamente.',
    }),
    ApiResponse({
      status: 401,
      description: 'No autorizado. El token de autenticación (JWT) no es válido o expiró.',
    }),
    ApiResponse({
      status: 403,
      description: 'Acceso prohibido. El usuario autenticado no posee el rol de ADMINISTRADOR.',
    }),
    ApiResponse({
      status: 500,
      description: 'Error interno del servidor al procesar o calcular las métricas del dashboard.',
    }),
  );
}

// ---------------------------------------------------------------------------
// Dashboard Soporte Remoto (endpoints independientes, solo rol SOPORTE_TECNICO)
// ---------------------------------------------------------------------------

// Respuesta 200 con el sobre estándar { status, message, data } del ResponseInterceptor
export function apiOkEnvelope(
  model: Type<unknown>,
  message: string,
  example: unknown,
  isArray = false,
  nullable = false,
) {
  return ApiResponse({
    status: HttpStatus.OK,
    description: message,
    schema: {
      properties: {
        status: { type: 'number', example: 200 },
        message: { type: 'string', example: message },
        data: isArray
          ? { type: 'array', items: { $ref: getSchemaPath(model) } }
          : nullable
            ? { allOf: [{ $ref: getSchemaPath(model) }], nullable: true }
            : { $ref: getSchemaPath(model) },
      },
      example: { status: 200, message, data: example },
    },
  });
}

// El tag y el bearer ('access-token') se declaran a nivel de controlador: Swagger concatena
// los de clase y método, por lo que repetirlos aquí los duplicaría.
function apiSoporteRemotoBase(summary: string, description: string) {
  return applyDecorators(
    ApiOperation({ summary, description }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Token inválido, expirado o ausente.',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'El usuario autenticado no tiene el rol SOPORTE_TECNICO.',
    }),
  );
}

const SOPORTE_KPIS_EJEMPLO = {
  ticketsAbiertos: 12,
  enEspera: 3,
  derivadosEstaSemana: 4,
};

const SOPORTE_COLA_EJEMPLO = [
  {
    idTicket: 128,
    pin: 'A7K2M9',
    asunto: 'La laptop no enciende',
    estado: 'En_Espera_Repuesto',
    clienteNombre: 'Corporación ACME S.A.C.',
    sucursalNombre: 'Sede Miraflores',
    equipoCodigo: 'LAP-0042',
    equipoModelo: 'Dell Latitude 5420',
    createdAt: '2026-12-10T14:32:00.000Z',
    updatedAt: '2026-12-11T09:15:00.000Z',
    contextoEtiqueta: 'Esperando repuesto',
  },
  {
    idTicket: 131,
    pin: 'Q4T8ZP',
    asunto: 'Error al abrir el sistema contable',
    estado: 'Asignado',
    clienteNombre: 'Corporación ACME S.A.C.',
    sucursalNombre: 'Sede San Isidro',
    equipoCodigo: 'PC-0107',
    equipoModelo: 'HP ProDesk 400 G7',
    createdAt: '2026-12-11T08:05:00.000Z',
    updatedAt: '2026-12-11T08:05:00.000Z',
    contextoEtiqueta: 'Software',
  },
];

const SOPORTE_DERIVACIONES_EJEMPLO = [
  {
    idCita: 45,
    idTicket: 126,
    pin: 'M3X9LC',
    asunto: 'Falla de red en el área de contabilidad',
    sucursalNombre: 'Sede Miraflores',
    estadoTicket: 'Derivado_InSitu',
    estadoCita: 'Pendiente',
    tecnicoInSituNombre: 'Ana Ruiz',
    fechaProgramada: '2026-12-14',
    franjaHoraria: '08:00 - 10:00',
    observaciones: 'Llevar cable de red de repuesto',
  },
];

const SOPORTE_FLUJO_EJEMPLO = {
  asignadosSemana: 21,
  cerradosSemana: 15,
  derivadosInSituTotal: 4,
  dias: [
    { fecha: '2026-12-09', dia: 'Mié', asignados: 4, cerrados: 3 },
    { fecha: '2026-12-10', dia: 'Jue', asignados: 6, cerrados: 5 },
    { fecha: '2026-12-11', dia: 'Vie', asignados: 5, cerrados: 3 },
  ],
};

export function ApiGetSoporteRemotoKpisDocs() {
  return applyDecorators(
    ApiExtraModels(SoporteRemotoKpisResponseDto),
    apiSoporteRemotoBase(
      'KPIs del Dashboard de Soporte Remoto',
      'Devuelve los indicadores del técnico autenticado: tickets abiertos, tickets en espera de repuesto y tickets derivados a In Situ en la semana en curso. El técnico se identifica por el JWT.',
    ),
    apiOkEnvelope(
      SoporteRemotoKpisResponseDto,
      'KPIs de soporte remoto obtenidos exitosamente',
      SOPORTE_KPIS_EJEMPLO,
    ),
  );
}

export function ApiGetSoporteColaTrabajoDocs() {
  return applyDecorators(
    ApiExtraModels(SoporteColaTicketResponseDto),
    apiSoporteRemotoBase(
      'Cola de trabajo del técnico de Soporte Remoto',
      'Devuelve los tickets del técnico autenticado que siguen en sus manos (Asignado, En_Progreso, Reabierto o En_Espera_Repuesto), del más antiguo al más reciente. Usa `queueLimit` para limitar la cantidad.',
    ),
    apiOkEnvelope(
      SoporteColaTicketResponseDto,
      'Cola de trabajo obtenida exitosamente',
      SOPORTE_COLA_EJEMPLO,
      true,
    ),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Parámetro `queueLimit` inválido (entero entre 1 y 50).',
    }),
  );
}

export function ApiGetSoporteDerivacionesInSituDocs() {
  return applyDecorators(
    ApiExtraModels(SoporteDerivacionInSituResponseDto),
    apiSoporteRemotoBase(
      'Derivaciones In Situ del técnico de Soporte Remoto',
      'Devuelve las citas In Situ vigentes (Pendiente, En_Camino o Reprogramada) de los tickets del técnico autenticado, ordenadas por fecha y hora, con un máximo de 20 registros.',
    ),
    apiOkEnvelope(
      SoporteDerivacionInSituResponseDto,
      'Derivaciones In Situ obtenidas exitosamente',
      SOPORTE_DERIVACIONES_EJEMPLO,
      true,
    ),
  );
}

export function ApiGetSoporteFlujoTicketsDocs() {
  return applyDecorators(
    ApiExtraModels(SoporteFlujoSemanalResponseDto, SoporteFlujoDiaResponseDto),
    apiSoporteRemotoBase(
      'Flujo de tickets del técnico de Soporte Remoto',
      'Devuelve, para los últimos `days` días (incluyendo hoy), los tickets asignados y cerrados por día del técnico autenticado, con totales y tickets derivados a In Situ. Los asignados se cuentan por fecha de creación del ticket.',
    ),
    apiOkEnvelope(
      SoporteFlujoSemanalResponseDto,
      'Flujo de tickets obtenido exitosamente',
      SOPORTE_FLUJO_EJEMPLO,
    ),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Parámetro `days` inválido (entero entre 1 y 31).',
    }),
  );
}

// ---------------------------------------------------------------------------
// Dashboard Soporte Insitu (endpoints independientes, solo rol SOPORTE_INSITU)
// ---------------------------------------------------------------------------

// El tag y el bearer ('access-token') se declaran a nivel de controlador: Swagger
// concatena los de clase y método, por lo que repetirlos aquí los duplicaría (igual que en el remoto).
function apiSoporteInsituBase(summary: string, description: string) {
  return applyDecorators(
    ApiOperation({ summary, description }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Token inválido, expirado o ausente.',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'El usuario autenticado no tiene el rol SOPORTE_INSITU.',
    }),
  );
}

const SOPORTE_INSITU_KPIS_EJEMPLO = {
  citasHoy: 3,
  enCamino: 1,
  completadasEstaSemana: 5,
};

const SOPORTE_INSITU_COLA_EJEMPLO = [
  {
    idCita: 45,
    idTicket: 128,
    pin: 'A7K2M9',
    asunto: 'La laptop no enciende',
    estadoTicket: 'Derivado_InSitu',
    estadoCita: 'Pendiente',
    fechaProgramada: '2026-12-14',
    franjaHoraria: '09:00 - 12:00',
    sucursalNombre: 'Sede Miraflores',
    sucursalDireccion: 'Av. Larco 123, Miraflores',
    clienteNombre: 'Corporación ACME S.A.C.',
    equipoCodigo: 'LAP-0042',
    equipoModelo: 'Dell Latitude 5420',
    observaciones: 'Llevar cable de red de repuesto',
  },
];

const SOPORTE_INSITU_FLUJO_EJEMPLO = {
  asignadasSemana: 9,
  completadasSemana: 7,
  dias: [
    { fecha: '2026-12-09', dia: 'Mié', asignadas: 2, completadas: 1 },
    { fecha: '2026-12-10', dia: 'Jue', asignadas: 1, completadas: 2 },
    { fecha: '2026-12-11', dia: 'Vie', asignadas: 2, completadas: 1 },
  ],
};

export function ApiGetSoporteInsituKpisDocs() {
  return applyDecorators(
    ApiExtraModels(SoporteInsituKpisResponseDto),
    apiSoporteInsituBase(
      'KPIs del Dashboard de Soporte Insitu',
      'Devuelve los indicadores del técnico insitu autenticado: citas vigentes de hoy, citas actualmente en curso y completadas desde el lunes de la semana en curso. El técnico se identifica por el JWT.',
    ),
    apiOkEnvelope(
      SoporteInsituKpisResponseDto,
      'KPIs de soporte insitu obtenidos exitosamente',
      SOPORTE_INSITU_KPIS_EJEMPLO,
    ),
  );
}

export function ApiGetSoporteInsituColaTrabajoDocs() {
  return applyDecorators(
    ApiExtraModels(SoporteInsituColaCitaResponseDto),
    apiSoporteInsituBase(
      'Cola de trabajo del técnico de Soporte Insitu',
      'Devuelve las citas vigentes (Pendiente, En_Camino o Reprogramada) asignadas al técnico autenticado, ordenadas por fecha y hora de visita. Usa `queueLimit` para limitar la cantidad.',
    ),
    apiOkEnvelope(
      SoporteInsituColaCitaResponseDto,
      'Cola de trabajo de soporte insitu obtenida exitosamente',
      SOPORTE_INSITU_COLA_EJEMPLO,
      true,
    ),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Parámetro `queueLimit` inválido (entero entre 1 y 50).',
    }),
  );
}

export function ApiGetSoporteInsituFlujoCitasDocs() {
  return applyDecorators(
    ApiExtraModels(SoporteInsituFlujoSemanalResponseDto, SoporteInsituFlujoDiaResponseDto),
    apiSoporteInsituBase(
      'Flujo de citas del técnico de Soporte Insitu',
      'Devuelve, para los últimos `days` días (incluyendo hoy), las citas asignadas y completadas por día del técnico autenticado. Las asignadas se cuentan por fecha de creación de la cita; las completadas, por su última actualización.',
    ),
    apiOkEnvelope(
      SoporteInsituFlujoSemanalResponseDto,
      'Flujo de citas de soporte insitu obtenido exitosamente',
      SOPORTE_INSITU_FLUJO_EJEMPLO,
    ),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Parámetro `days` inválido (entero entre 1 y 31).',
    }),
  );
}
