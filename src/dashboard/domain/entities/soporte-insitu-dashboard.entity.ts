// src/dashboard/domain/entities/soporte-insitu-dashboard.entity.ts
//
// Entidades de salida del dashboard insitu: son los tipos que devuelve el repositorio
// (tras mapear las filas de `citas_soporte`) y que el controlador entrega al front
// con la forma de los DTOs de respuesta en `infrastructure/dtos/`.
// Los estados reutilizan los unions definidos en soporte-remoto-dashboard.entity.ts.
import {
  SoporteCitaEstado,
  SoporteTicketEstado,
} from './soporte-remoto-dashboard.entity';

export interface SoporteInsituKpis {
  /** Citas vigentes (Pendiente, En_Camino o Reprogramada) programadas para hoy */
  citasHoy: number;
  /** Citas que el técnico tiene actualmente en curso (En_Camino) */
  enCamino: number;
  /** Citas completadas por el técnico desde el lunes de la semana en curso */
  completadasEstaSemana: number;
}

// Ítem de la cola de trabajo del técnico insitu: sus citas vigentes, ordenadas por visita
export interface SoporteInsituColaCitaItem {
  idCita: number;
  idTicket: number;
  pin: string;
  asunto: string;
  estadoTicket: SoporteTicketEstado;
  estadoCita: SoporteCitaEstado;
  /** Fecha de la cita en formato YYYY-MM-DD */
  fechaProgramada: string;
  /** Rango "HH:mm - HH:mm" derivado de hora_inicio / hora_fin */
  franjaHoraria: string;
  sucursalNombre: string;
  sucursalDireccion: string;
  clienteNombre: string;
  equipoCodigo: string;
  equipoModelo: string;
  observaciones?: string;
}

// Serie diaria del flujo: `asignadas` = citas creadas ese día (la cita nace en la
// derivación del remoto, así que su created_at marca cuándo se le asignó la visita);
// `completadas` = citas que ese día pasaron a Completada (se cuentan por updated_at).
export interface SoporteInsituFlujoDiaItem {
  /** Fecha del día en formato YYYY-MM-DD */
  fecha: string;
  /** Abreviatura del día (Lun, Mar, ...) */
  dia: string;
  asignadas: number;
  completadas: number;
}

export interface SoporteInsituFlujoSemanal {
  asignadasSemana: number;
  completadasSemana: number;
  dias: SoporteInsituFlujoDiaItem[];
}
