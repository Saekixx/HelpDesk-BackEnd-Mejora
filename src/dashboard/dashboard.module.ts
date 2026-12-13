// src/dashboard/dashboard.module.ts
import { Module } from '@nestjs/common';
import { DashboardController } from './infrastructure/controllers/dashboard.controller';
import { SoporteRemotoDashboardController } from './infrastructure/controllers/soporte-remoto-dashboard.controller';
import { ClienteTrabajadorDashboardController } from './infrastructure/controllers/cliente-trabajador-dashboard.controller';
import { GetAdminDashboardMetricsUseCase } from './application/use-cases/get-admin-dashboard-metrics.use-case';
import { GetSoporteRemotoKpisUseCase } from './application/use-cases/get-soporte-remoto-kpis.use-case';
import { GetSoporteColaTrabajoUseCase } from './application/use-cases/get-soporte-cola-trabajo.use-case';
import { GetSoporteDerivacionesInSituUseCase } from './application/use-cases/get-soporte-derivaciones-insitu.use-case';
import { GetSoporteFlujoTicketsUseCase } from './application/use-cases/get-soporte-flujo-tickets.use-case';
import { GetClienteTrabajadorKpisUseCase } from './application/use-cases/get-cliente-trabajador-kpis.use-case';
import { GetClienteTrabajadorTicketsRecientesUseCase } from './application/use-cases/get-cliente-trabajador-tickets-recientes.use-case';
import { GetClienteTrabajadorTecnicoAsignadoUseCase } from './application/use-cases/get-cliente-trabajador-tecnico-asignado.use-case';
import { GetClienteTrabajadorVolumenTicketsUseCase } from './application/use-cases/get-cliente-trabajador-volumen-tickets.use-case';
import { GetClienteTrabajadorAvisosUseCase } from './application/use-cases/get-cliente-trabajador-avisos.use-case';
import { DASHBOARD_REPOSITORY } from './domain/ports/dashboard.repository.port';
import { DashboardPrismaRepository } from './infrastructure/adapters/persistence/dashboard-prisma.repository';
import { PrismaService } from '@/common/infrastructure/prisma/prisma.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    AuthModule,
  ],
  controllers: [
    DashboardController,
    SoporteRemotoDashboardController,
    ClienteTrabajadorDashboardController,
  ],
  providers: [
    GetAdminDashboardMetricsUseCase,
    GetSoporteRemotoKpisUseCase,
    GetSoporteColaTrabajoUseCase,
    GetSoporteDerivacionesInSituUseCase,
    GetSoporteFlujoTicketsUseCase,
    GetClienteTrabajadorKpisUseCase,
    GetClienteTrabajadorTicketsRecientesUseCase,
    GetClienteTrabajadorTecnicoAsignadoUseCase,
    GetClienteTrabajadorVolumenTicketsUseCase,
    GetClienteTrabajadorAvisosUseCase,
    PrismaService,
    {
      provide: DASHBOARD_REPOSITORY,
      useClass: DashboardPrismaRepository,
    },
  ],
  exports: [
    GetAdminDashboardMetricsUseCase,
    GetSoporteRemotoKpisUseCase,
    GetSoporteColaTrabajoUseCase,
    GetSoporteDerivacionesInSituUseCase,
    GetSoporteFlujoTicketsUseCase,
    GetClienteTrabajadorKpisUseCase,
    GetClienteTrabajadorTicketsRecientesUseCase,
    GetClienteTrabajadorTecnicoAsignadoUseCase,
    GetClienteTrabajadorVolumenTicketsUseCase,
    GetClienteTrabajadorAvisosUseCase,
  ],
})
export class DashboardModule {}