// src/dashboard/application/use-cases/get-cliente-trabajador-volumen-tickets.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import {
  DASHBOARD_REPOSITORY,
  DashboardRepositoryPort,
} from '../../domain/ports/dashboard.repository.port';
import {
  ClienteTrabajadorFilterCriteria,
  normalizeClienteTrabajadorCriteria,
} from '../../domain/criteria/cliente-trabajador-filter.criteria';
import { ClienteVolumenTickets } from '../../domain/entities/cliente-trabajador-dashboard.entity';
import { assertIdTrabajador } from '../validators/assert-id-trabajador';

@Injectable()
export class GetClienteTrabajadorVolumenTicketsUseCase {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly dashboardRepository: DashboardRepositoryPort,
  ) {}

  async execute(
    idTrabajador: number,
    criteria: Partial<Pick<ClienteTrabajadorFilterCriteria, 'days'>> = {},
  ): Promise<ClienteVolumenTickets> {
    assertIdTrabajador(idTrabajador);
    const { days } = normalizeClienteTrabajadorCriteria(criteria);

    return this.dashboardRepository.getClienteTrabajadorVolumenTickets(
      idTrabajador,
      days,
    );
  }
}
