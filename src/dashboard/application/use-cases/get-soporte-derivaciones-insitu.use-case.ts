// src/dashboard/application/use-cases/get-soporte-derivaciones-insitu.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import {
  DASHBOARD_REPOSITORY,
  DashboardRepositoryPort,
} from '../../domain/ports/dashboard.repository.port';
import { SoporteDerivacionInSituItem } from '../../domain/entities/soporte-remoto-dashboard.entity';

@Injectable()
export class GetSoporteDerivacionesInSituUseCase {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly dashboardRepository: DashboardRepositoryPort,
  ) {}

  execute(idSoporte: number): Promise<SoporteDerivacionInSituItem[]> {
    return this.dashboardRepository.getSoporteDerivacionesInSitu(idSoporte);
  }
}
