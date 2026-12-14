// src/dashboard/application/use-cases/get-soporte-insitu-cola-trabajo.use-case.ts
//
// Caso de uso de la cola de trabajo: además de reenviar el id del técnico (del JWT)
// al repositorio, clampa `queueLimit` entre 1 y 50 (default 10) como segunda barrera
// tras la validación del DTO, por si se invoca fuera del flujo HTTP.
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
import { SoporteInsituColaCitaItem } from '../../domain/entities/soporte-insitu-dashboard.entity';

@Injectable()
export class GetSoporteInsituColaTrabajoUseCase {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly dashboardRepository: DashboardRepositoryPort,
  ) {}

  execute(
    idTecnico: number,
    criteria: Partial<Pick<SoporteRemotoFilterCriteria, 'queueLimit'>> = {},
  ): Promise<SoporteInsituColaCitaItem[]> {
    const limit = Math.min(
      Math.max(
        criteria.queueLimit ?? SOPORTE_REMOTO_FILTER_DEFAULTS.queueLimit,
        1,
      ),
      SOPORTE_REMOTO_FILTER_MAX.queueLimit,
    );

    return this.dashboardRepository.getSoporteInsituColaTrabajo(
      idTecnico,
      limit,
    );
  }
}
