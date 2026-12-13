// src/dashboard/application/use-cases/get-cliente-trabajador-tecnico-asignado.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import {
  DASHBOARD_REPOSITORY,
  DashboardRepositoryPort,
} from '../../domain/ports/dashboard.repository.port';
import { ClienteTecnicoAsignado } from '../../domain/entities/cliente-trabajador-dashboard.entity';
import { assertIdTrabajador } from '../validators/assert-id-trabajador';

@Injectable()
export class GetClienteTrabajadorTecnicoAsignadoUseCase {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly dashboardRepository: DashboardRepositoryPort,
  ) {}

  async execute(idTrabajador: number): Promise<ClienteTecnicoAsignado | null> {
    assertIdTrabajador(idTrabajador);

    return this.dashboardRepository.getClienteTrabajadorTecnicoAsignado(
      idTrabajador,
    );
  }
}
