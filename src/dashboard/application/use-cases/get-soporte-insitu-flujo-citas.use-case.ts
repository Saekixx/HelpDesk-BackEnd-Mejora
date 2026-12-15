// src/dashboard/application/use-cases/get-soporte-insitu-flujo-citas.use-case.ts
//
// Caso de uso del flujo de citas: reenvía el id del técnico (del JWT) con la ventana
// de días ya clampada entre 1 y 31 (default 7, misma segunda barrera que en la cola);
// el repositorio agrupa por día y la serie resultante va al gráfico del front.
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
import { SoporteInsituFlujoSemanal } from '../../domain/entities/soporte-insitu-dashboard.entity';

@Injectable()
export class GetSoporteInsituFlujoCitasUseCase {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly dashboardRepository: DashboardRepositoryPort,
  ) {}

  execute(
    idTecnico: number,
    criteria: Partial<Pick<SoporteRemotoFilterCriteria, 'days'>> = {},
  ): Promise<SoporteInsituFlujoSemanal> {
    const days = Math.min(
      Math.max(criteria.days ?? SOPORTE_REMOTO_FILTER_DEFAULTS.days, 1),
      SOPORTE_REMOTO_FILTER_MAX.days,
    );

    return this.dashboardRepository.getSoporteInsituFlujoCitas(idTecnico, days);
  }
}
