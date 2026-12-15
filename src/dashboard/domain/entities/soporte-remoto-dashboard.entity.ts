// src/dashboard/domain/entities/soporte-remoto-dashboard.entity.ts

export const SOPORTE_TICKET_ESTADOS = [
  'Pendiente',
  'Asignado',
  'En_Progreso',
  'Derivado_InSitu',
  'En_Espera_Repuesto',
  'Reabierto',
  'Cerrado',
] as const;
export type SoporteTicketEstado = (typeof SOPORTE_TICKET_ESTADOS)[number];

export const SOPORTE_CITA_ESTADOS = [
  'Pendiente',
  'En_Camino',
  'Completada',
  'Cancelada',
  'Reprogramada',
] as const;
export type SoporteCitaEstado = (typeof SOPORTE_CITA_ESTADOS)[number];

export interface SoporteRemotoKpis {
  ticketsAbiertos: number;
  enEspera: number;
  derivadosEstaSemana: number;
}

export interface SoporteColaTicketItem {
  idTicket: number;
  pin: string;
  asunto: string;
  estado: SoporteTicketEstado;
  clienteNombre: string;
  sucursalNombre: string;
  equipoCodigo: string;
  equipoModelo: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  contextoEtiqueta?: string;
}

export interface SoporteDerivacionInSituItem {
  idCita: number;
  idTicket: number;
  pin: string;
  asunto: string;
  sucursalNombre: string;
  estadoTicket: SoporteTicketEstado;
  estadoCita: SoporteCitaEstado;
  tecnicoInSituNombre: string;
  /** Fecha de la cita en formato YYYY-MM-DD */
  fechaProgramada: string;
  /** Rango "HH:mm - HH:mm" derivado de hora_inicio / hora_fin */
  franjaHoraria: string;
  observaciones?: string;
}

export interface SoporteFlujoDiaItem {
  /** Fecha del día en formato YYYY-MM-DD */
  fecha: string;
  /** Abreviatura del día (Lun, Mar, ...) */
  dia: string;
  asignados: number;
  cerrados: number;
}

export interface SoporteFlujoSemanal {
  asignadosSemana: number;
  cerradosSemana: number;
  derivadosInSituTotal: number;
  dias: SoporteFlujoDiaItem[];
}
