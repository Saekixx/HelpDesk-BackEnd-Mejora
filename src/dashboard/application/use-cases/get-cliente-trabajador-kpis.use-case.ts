// src/dashboard/application/use-cases/get-cliente-trabajador-kpis.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import {
  DASHBOARD_REPOSITORY,
  DashboardRepositoryPort,
} from '../../domain/ports/dashboard.repository.port';
import { ClienteTrabajadorKpis } from '../../domain/entities/cliente-trabajador-dashboard.entity';
import { assertIdTrabajador } from '../validators/assert-id-trabajador';

@Injectable()
export class GetClienteTrabajadorKpisUseCase {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly dashboardRepository: DashboardRepositoryPort,
  ) {}

  async execute(idTrabajador: number): Promise<ClienteTrabajadorKpis> {
    assertIdTrabajador(idTrabajador);

    return this.dashboardRepository.getClienteTrabajadorKpis(idTrabajador);
  }
}
