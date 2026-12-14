// src/dashboard/application/use-cases/get-soporte-insitu-kpis.use-case.ts
//
// Caso de uso del bloque KPIs: recibe el id del técnico desde el controlador
// (sale del `sub` del JWT, nunca de un parámetro) y lo reenvía tal cual al puerto
// del repositorio; la entidad retornada sube al controlador y de ahí al front.
import { Inject, Injectable } from '@nestjs/common';
import {
  DASHBOARD_REPOSITORY,
  DashboardRepositoryPort,
} from '../../domain/ports/dashboard.repository.port';
import { SoporteInsituKpis } from '../../domain/entities/soporte-insitu-dashboard.entity';

@Injectable()
export class GetSoporteInsituKpisUseCase {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly dashboardRepository: DashboardRepositoryPort,
  ) {}

  execute(idTecnico: number): Promise<SoporteInsituKpis> {
    return this.dashboardRepository.getSoporteInsituKpis(idTecnico);
  }
}
