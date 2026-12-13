// src/dashboard/application/use-cases/get-cliente-trabajador-avisos.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import {
  DASHBOARD_REPOSITORY,
  DashboardRepositoryPort,
} from '../../domain/ports/dashboard.repository.port';
import { ClienteAvisoImportante } from '../../domain/entities/cliente-trabajador-dashboard.entity';
import { assertIdTrabajador } from '../validators/assert-id-trabajador';

@Injectable()
export class GetClienteTrabajadorAvisosUseCase {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly dashboardRepository: DashboardRepositoryPort,
  ) {}

  async execute(idTrabajador: number): Promise<ClienteAvisoImportante[]> {
    assertIdTrabajador(idTrabajador);

    return this.dashboardRepository.getClienteTrabajadorAvisos(idTrabajador);
  }
}
