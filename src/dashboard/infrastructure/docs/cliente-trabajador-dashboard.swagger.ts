// src/dashboard/infrastructure/docs/cliente-trabajador-dashboard.swagger.ts
import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiExtraModels, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ClienteTrabajadorKpisResponseDto } from '../dtos/cliente-trabajador-kpis-response.dto';
import { ClienteTicketRecienteResponseDto } from '../dtos/cliente-ticket-reciente-response.dto';
import {
  ClienteCitaActivaResponseDto,
  ClienteTecnicoAsignadoResponseDto,
} from '../dtos/cliente-tecnico-asignado-response.dto';
import {
  ClienteVolumenDiaResponseDto,
  ClienteVolumenTicketsResponseDto,
} from '../dtos/cliente-volumen-tickets-response.dto';
import { ClienteAvisoImportanteResponseDto } from '../dtos/cliente-aviso-importante-response.dto';
import { apiOkEnvelope } from './dashboard.swagger';

// El tag y el bearer ('access-token') se declaran a nivel de controlador: Swagger concatena
// los de clase y método, por lo que repetirlos aquí los duplicaría.
function apiClienteTrabajadorBase(summary: string, description: string) {
  return applyDecorators(
    ApiOperation({ summary, description }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description:
        'Token inválido, expirado o ausente, o sin un identificador de usuario válido.',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'El usuario autenticado no tiene el rol CLIENTE_TRABAJADOR.',
    }),
  );
}

const KPIS_EJEMPLO = {
  pendientesAsignacion: 1,
  enAtencion: 3,
  visitaTecnicaEnEspera: 1,
  cerradosTotal: 14,
  cerradosEstaSemana: 2,
  nombreCompleto: 'Luis Paz',
  empresaNombre: 'Corporación ACME S.A.C.',
  sucursalNombre: 'Sede Miraflores',
  areaNombre: 'Contabilidad',
};

const TICKETS_RECIENTES_EJEMPLO = [
  {
    idTicket: 128,
    pin: 'A7K2M9',
    asunto: 'La laptop no enciende',
    estado: 'En_Progreso',
    equipoNombre: 'LAP-0042',
    equipoModelo: 'Dell Latitude 5420',
    sucursalNombre: 'Sede Miraflores',
    tecnicoRemotoNombre: 'Eva Gil',
    tecnicoInSituNombre: null,
    createdAt: '2026-12-10T14:32:00.000Z',
    updatedAt: '2026-12-11T09:15:00.000Z',
  },
  {
    idTicket: 126,
    pin: 'M3X9LC',
    asunto: 'Falla de red en el área de contabilidad',
    estado: 'Derivado_InSitu',
    equipoNombre: 'PC-0107',
    equipoModelo: 'HP ProDesk 400 G7',
    sucursalNombre: 'Sede Miraflores',
    tecnicoRemotoNombre: 'Eva Gil',
    tecnicoInSituNombre: 'Ana Ruiz',
    createdAt: '2026-12-09T08:05:00.000Z',
    updatedAt: '2026-12-10T16:40:00.000Z',
  },
];

const TECNICO_ASIGNADO_EJEMPLO = {
  idUsuario: 3,
  nombreCompleto: 'Eva Gil',
  correo: 'eva.gil@helpdesk.com',
  telefono: '987654321',
  ticketPin: 'M3X9LC',
  ticketAsunto: 'Falla de red en el área de contabilidad',
  ticketEstado: 'Derivado_InSitu',
  citaActiva: {
    idCita: 45,
    fechaProgramada: '2026-12-14',
    franjaHoraria: '08:00 - 10:00',
    estadoCita: 'Pendiente',
    tecnicoInSituNombre: 'Ana Ruiz',
    sucursalNombre: 'Sede Miraflores',
    observaciones: null,
  },
};

const VOLUMEN_EJEMPLO = {
  registradosMes: 6,
  enAtencionActiva: 3,
  cerradosTotal: 14,
  dias: [
    { fecha: '2026-12-09', dia: 'Mié', creados: 1 },
    { fecha: '2026-12-10', dia: 'Jue', creados: 0 },
    { fecha: '2026-12-11', dia: 'Vie', creados: 2 },
  ],
};

const AVISOS_EJEMPLO = [
  {
    id: 'VISITA_PROGRAMADA-126',
    tipo: 'VISITA_PROGRAMADA',
    titulo: 'Visita técnica programada',
    detalle: 'Ana Ruiz visitará Sede Miraflores el 14/12/2026 (08:00 - 10:00).',
    pinTicket: 'M3X9LC',
    asuntoTicket: 'Falla de red en el área de contabilidad',
    estadoTicket: 'Derivado_InSitu',
    soporteNombre: 'Eva Gil',
    fechaProgramada: '2026-12-14',
  },
  {
    id: 'INFO_ADICIONAL-128',
    tipo: 'INFO_ADICIONAL',
    titulo: 'Ticket en atención',
    detalle: 'Eva Gil está trabajando en tu ticket.',
    pinTicket: 'A7K2M9',
    asuntoTicket: 'La laptop no enciende',
    estadoTicket: 'En_Progreso',
    soporteNombre: 'Eva Gil',
    fechaProgramada: null,
  },
];

export function ApiGetClienteTrabajadorKpisDocs() {
  return applyDecorators(
    ApiExtraModels(ClienteTrabajadorKpisResponseDto),
    apiClienteTrabajadorBase(
      'KPIs del Dashboard de Cliente Trabajador',
      'Devuelve los contadores de tickets del trabajador autenticado (pendientes de asignación, en atención, en espera de visita técnica y cerrados) junto con su empresa, sucursal y área. El trabajador se identifica por el JWT.',
    ),
    apiOkEnvelope(
      ClienteTrabajadorKpisResponseDto,
      'KPIs del cliente trabajador obtenidos exitosamente',
      KPIS_EJEMPLO,
    ),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'El usuario del token ya no existe.',
    }),
  );
}

export function ApiGetClienteTrabajadorTicketsRecientesDocs() {
  return applyDecorators(
    ApiExtraModels(ClienteTicketRecienteResponseDto),
    apiClienteTrabajadorBase(
      'Tickets recientes del cliente trabajador',
      'Devuelve los últimos tickets del trabajador autenticado, del más recientemente actualizado al más antiguo, con su equipo, sucursal y técnicos (remoto e In Situ) cuando existen. Usa `limit` para limitar la cantidad.',
    ),
    apiOkEnvelope(
      ClienteTicketRecienteResponseDto,
      'Tickets recientes obtenidos exitosamente',
      TICKETS_RECIENTES_EJEMPLO,
      true,
    ),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Parámetro `limit` inválido (entero entre 1 y 30).',
    }),
  );
}

export function ApiGetClienteTrabajadorTecnicoAsignadoDocs() {
  return applyDecorators(
    ApiExtraModels(
      ClienteTecnicoAsignadoResponseDto,
      ClienteCitaActivaResponseDto,
    ),
    apiClienteTrabajadorBase(
      'Técnico asignado al cliente trabajador',
      'Devuelve el técnico remoto del ticket activo (no cerrado) más reciente del trabajador autenticado, con su cita In Situ vigente si existe. `data` es `null` cuando el trabajador no tiene ningún ticket activo con técnico asignado.',
    ),
    apiOkEnvelope(
      ClienteTecnicoAsignadoResponseDto,
      'Técnico asignado obtenido exitosamente',
      TECNICO_ASIGNADO_EJEMPLO,
      false,
      true,
    ),
  );
}

export function ApiGetClienteTrabajadorVolumenTicketsDocs() {
  return applyDecorators(
    ApiExtraModels(
      ClienteVolumenTicketsResponseDto,
      ClienteVolumenDiaResponseDto,
    ),
    apiClienteTrabajadorBase(
      'Volumen de tickets del cliente trabajador',
      'Devuelve los tickets creados por el trabajador autenticado en los últimos `days` días (incluyendo hoy), junto con los registrados en el mes, los que siguen en atención y el total de cerrados.',
    ),
    apiOkEnvelope(
      ClienteVolumenTicketsResponseDto,
      'Volumen de tickets obtenido exitosamente',
      VOLUMEN_EJEMPLO,
    ),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Parámetro `days` inválido (entero entre 1 y 31).',
    }),
  );
}

export function ApiGetClienteTrabajadorAvisosDocs() {
  return applyDecorators(
    ApiExtraModels(ClienteAvisoImportanteResponseDto),
    apiClienteTrabajadorBase(
      'Avisos importantes del cliente trabajador',
      'Devuelve avisos construidos a partir de los tickets y citas reales del trabajador autenticado: visitas técnicas programadas, tickets reabiertos, tickets en espera de repuesto y tickets en atención. Ordenados por relevancia (visitas por fecha más próxima primero), con un máximo de 20 tickets considerados.',
    ),
    apiOkEnvelope(
      ClienteAvisoImportanteResponseDto,
      'Avisos obtenidos exitosamente',
      AVISOS_EJEMPLO,
      true,
    ),
  );
}
