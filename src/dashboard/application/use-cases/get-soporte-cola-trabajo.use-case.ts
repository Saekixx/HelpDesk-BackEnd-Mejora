// src/dashboard/application/use-cases/get-soporte-cola-trabajo.use-case.ts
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
import { SoporteColaTicketItem } from '../../domain/entities/soporte-remoto-dashboard.entity';

@Injectable()
export class GetSoporteColaTrabajoUseCase {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly dashboardRepository: DashboardRepositoryPort,
  ) {}

  execute(
    idSoporte: number,
    criteria: Partial<Pick<SoporteRemotoFilterCriteria, 'queueLimit'>> = {},
  ): Promise<SoporteColaTicketItem[]> {
    const limit = Math.min(
      Math.max(criteria.queueLimit ?? SOPORTE_REMOTO_FILTER_DEFAULTS.queueLimit, 1),
      SOPORTE_REMOTO_FILTER_MAX.queueLimit,
    );

    return this.dashboardRepository.getSoporteColaTrabajo(idSoporte, limit);
  }
}
