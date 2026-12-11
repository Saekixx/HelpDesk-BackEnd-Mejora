// src/dashboard/application/use-cases/get-soporte-remoto-kpis.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import {
  DASHBOARD_REPOSITORY,
  DashboardRepositoryPort,
} from '../../domain/ports/dashboard.repository.port';
import { SoporteRemotoKpis } from '../../domain/entities/soporte-remoto-dashboard.entity';

@Injectable()
export class GetSoporteRemotoKpisUseCase {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly dashboardRepository: DashboardRepositoryPort,
  ) {}

  execute(idSoporte: number): Promise<SoporteRemotoKpis> {
    return this.dashboardRepository.getSoporteRemotoKpis(idSoporte);
  }
}
