// src/dashboard/domain/entities/cliente-trabajador-dashboard.entity.ts
import {
  SoporteCitaEstado,
  SoporteTicketEstado,
} from './soporte-remoto-dashboard.entity';

export const CLIENTE_AVISO_TIPOS = [
  'INFO_ADICIONAL',
  'VISITA_PROGRAMADA',
  'ESPERA_REPUESTO',
  'REABIERTO',
] as const;
export type ClienteAvisoTipo = (typeof CLIENTE_AVISO_TIPOS)[number];

export interface ClienteTrabajadorKpis {
  /** Tickets del trabajador aún sin técnico asignado (Pendiente) */
  pendientesAsignacion: number;
  /** Tickets en manos de soporte remoto (Asignado, En_Progreso, Reabierto o En_Espera_Repuesto) */
  enAtencion: number;
  /** Tickets derivados a In Situ, a la espera de la visita técnica (Derivado_InSitu) */
  visitaTecnicaEnEspera: number;
  cerradosTotal: number;
  /** Tickets cerrados desde el lunes de la semana en curso */
  cerradosEstaSemana: number;
  // Contexto básico del trabajador (null si el usuario no tiene la relación)
  nombreCompleto: string;
  empresaNombre: string | null;
  sucursalNombre: string | null;
  areaNombre: string | null;
}

export interface ClienteTicketRecienteItem {
  idTicket: number;
  pin: string;
  asunto: string;
  estado: SoporteTicketEstado;
  equipoNombre: string;
  equipoModelo: string;
  sucursalNombre: string;
  /** null mientras el ticket no tenga técnico remoto asignado */
  tecnicoRemotoNombre: string | null;
  /** null si el ticket no tiene una cita In Situ */
  tecnicoInSituNombre: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface ClienteCitaActiva {
  idCita: number;
  /** Fecha de la cita en formato YYYY-MM-DD */
  fechaProgramada: string;
  /** Rango "HH:mm - HH:mm" derivado de hora_inicio / hora_fin */
  franjaHoraria: string;
  estadoCita: SoporteCitaEstado;
  tecnicoInSituNombre: string;
  sucursalNombre: string;
  observaciones: string | null;
}

export interface ClienteTecnicoAsignado {
  /** Técnico remoto asignado al ticket */
  idUsuario: number;
  nombreCompleto: string;
  correo: string | null;
  telefono: string | null;
  ticketPin: string;
  ticketAsunto: string;
  ticketEstado: SoporteTicketEstado;
  /** Cita In Situ vigente del ticket, o null si no hay */
  citaActiva: ClienteCitaActiva | null;
}

export interface ClienteVolumenDiaItem {
  /** Fecha del día en formato YYYY-MM-DD */
  fecha: string;
  /** Abreviatura del día (Lun, Mar, ...) */
  dia: string;
  creados: number;
}

export interface ClienteVolumenTickets {
  registradosMes: number;
  /** Tickets del trabajador aún abiertos en soporte remoto (mismo criterio que `enAtencion`) */
  enAtencionActiva: number;
  cerradosTotal: number;
  dias: ClienteVolumenDiaItem[];
}

export interface ClienteAvisoImportante {
  /** Identificador estable del aviso (p. ej. `REABIERTO-128`) */
  id: string;
  tipo: ClienteAvisoTipo;
  titulo: string;
  detalle: string;
  pinTicket: string;
  asuntoTicket: string;
  estadoTicket: SoporteTicketEstado;
  /** Técnico asociado al aviso; null si no hay */
  soporteNombre: string | null;
  /** Fecha de la visita (YYYY-MM-DD); solo aplica a VISITA_PROGRAMADA */
  fechaProgramada: string | null;
}
