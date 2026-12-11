// src/dashboard/domain/ports/dashboard.repository.port.ts
import { AdminDashboardMetrics } from '../entities/admin-dashboard-metrics.entity';
import {
  SoporteColaTicketItem,
  SoporteDerivacionInSituItem,
  SoporteFlujoSemanal,
  SoporteRemotoKpis,
} from '../entities/soporte-remoto-dashboard.entity';
import { DashboardFilterCriteria } from '../criteria/dashboard-filter.criteria';

export const DASHBOARD_REPOSITORY = 'DASHBOARD_REPOSITORY';

export interface DashboardRepositoryPort {
  getAdminMetrics(filters: DashboardFilterCriteria): Promise<AdminDashboardMetrics>;

  // Dashboard Soporte Remoto (consultas independientes por bloque)
  getSoporteRemotoKpis(idSoporte: number): Promise<SoporteRemotoKpis>;
  getSoporteColaTrabajo(idSoporte: number, limit: number): Promise<SoporteColaTicketItem[]>;
  getSoporteDerivacionesInSitu(idSoporte: number): Promise<SoporteDerivacionInSituItem[]>;
  getSoporteFlujoTickets(idSoporte: number, days: number): Promise<SoporteFlujoSemanal>;
}
