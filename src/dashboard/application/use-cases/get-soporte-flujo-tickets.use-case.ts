// src/dashboard/application/use-cases/get-soporte-flujo-tickets.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import {
  DASHBOARD_REPOSITORY,
  DashboardRepositoryPort,
} from '../../domain/ports/dashboard.repository.port';
import {
  SOPORTE_REMOTO_FILTER_DEFAULTS,
  SOPORTE_REMOTO_FILTER_MAX,
  SoporteRemotoFilterCriteria,
} from '../../domain/criteria/soporte-remoto-filter.criteria';
import { SoporteFlujoSemanal } from '../../domain/entities/soporte-remoto-dashboard.entity';

@Injectable()
export class GetSoporteFlujoTicketsUseCase {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly dashboardRepository: DashboardRepositoryPort,
  ) {}

  execute(
    idSoporte: number,
    criteria: Partial<Pick<SoporteRemotoFilterCriteria, 'days'>> = {},
  ): Promise<SoporteFlujoSemanal> {
    const days = Math.min(
      Math.max(criteria.days ?? SOPORTE_REMOTO_FILTER_DEFAULTS.days, 1),
      SOPORTE_REMOTO_FILTER_MAX.days,
    );

    return this.dashboardRepository.getSoporteFlujoTickets(idSoporte, days);
  }
}
