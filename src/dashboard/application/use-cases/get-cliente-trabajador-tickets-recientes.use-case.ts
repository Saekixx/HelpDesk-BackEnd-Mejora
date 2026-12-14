// src/dashboard/application/use-cases/get-cliente-trabajador-tickets-recientes.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import {
  DASHBOARD_REPOSITORY,
  DashboardRepositoryPort,
} from '../../domain/ports/dashboard.repository.port';
import {
  ClienteTrabajadorFilterCriteria,
  normalizeClienteTrabajadorCriteria,
} from '../../domain/criteria/cliente-trabajador-filter.criteria';
import { ClienteTicketRecienteItem } from '../../domain/entities/cliente-trabajador-dashboard.entity';
import { assertIdTrabajador } from '../validators/assert-id-trabajador';

@Injectable()
export class GetClienteTrabajadorTicketsRecientesUseCase {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly dashboardRepository: DashboardRepositoryPort,
  ) {}

  async execute(
    idTrabajador: number,
    criteria: Partial<Pick<ClienteTrabajadorFilterCriteria, 'limit'>> = {},
  ): Promise<ClienteTicketRecienteItem[]> {
    assertIdTrabajador(idTrabajador);
    const { limit } = normalizeClienteTrabajadorCriteria(criteria);

    return this.dashboardRepository.getClienteTrabajadorTicketsRecientes(
      idTrabajador,
      limit,
    );
  }
}
