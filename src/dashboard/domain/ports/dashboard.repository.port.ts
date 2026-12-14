// src/dashboard/domain/ports/dashboard.repository.port.ts
import { AdminDashboardMetrics } from '../entities/admin-dashboard-metrics.entity';
import {
  SoporteColaTicketItem,
  SoporteDerivacionInSituItem,
  SoporteFlujoSemanal,
  SoporteRemotoKpis,
} from '../entities/soporte-remoto-dashboard.entity';
import {
  ClienteAvisoImportante,
  ClienteTecnicoAsignado,
  ClienteTicketRecienteItem,
  ClienteTrabajadorKpis,
  ClienteVolumenTickets,
} from '../entities/cliente-trabajador-dashboard.entity';
import {
  SoporteInsituColaCitaItem,
  SoporteInsituFlujoSemanal,
  SoporteInsituKpis,
} from '../entities/soporte-insitu-dashboard.entity';
import { DashboardFilterCriteria } from '../criteria/dashboard-filter.criteria';

export const DASHBOARD_REPOSITORY = 'DASHBOARD_REPOSITORY';

export interface DashboardRepositoryPort {
  getAdminMetrics(filters: DashboardFilterCriteria): Promise<AdminDashboardMetrics>;

  // Dashboard Soporte Remoto (consultas independientes por bloque)
  getSoporteRemotoKpis(idSoporte: number): Promise<SoporteRemotoKpis>;
  getSoporteColaTrabajo(idSoporte: number, limit: number): Promise<SoporteColaTicketItem[]>;
  getSoporteDerivacionesInSitu(idSoporte: number): Promise<SoporteDerivacionInSituItem[]>;
  getSoporteFlujoTickets(idSoporte: number, days: number): Promise<SoporteFlujoSemanal>;

  // Dashboard Cliente Trabajador (consultas independientes por bloque)
  getClienteTrabajadorKpis(idTrabajador: number): Promise<ClienteTrabajadorKpis>;
  getClienteTrabajadorTicketsRecientes(
    idTrabajador: number,
    limit: number,
  ): Promise<ClienteTicketRecienteItem[]>;
  getClienteTrabajadorTecnicoAsignado(idTrabajador: number): Promise<ClienteTecnicoAsignado | null>;
  getClienteTrabajadorVolumenTickets(
    idTrabajador: number,
    days: number,
  ): Promise<ClienteVolumenTickets>;
  getClienteTrabajadorAvisos(idTrabajador: number): Promise<ClienteAvisoImportante[]>;

  // Dashboard Soporte Insitu (bloques independientes, igual que el remoto):
  // los implementa DashboardPrismaRepository consultando `citas_soporte` filtrado
  // por id_tecnico; la salida la consumen los casos de uso get-soporte-insitu-*.
  getSoporteInsituKpis(idTecnico: number): Promise<SoporteInsituKpis>;
  getSoporteInsituColaTrabajo(idTecnico: number, limit: number): Promise<SoporteInsituColaCitaItem[]>;
  getSoporteInsituFlujoCitas(idTecnico: number, days: number): Promise<SoporteInsituFlujoSemanal>;
}
