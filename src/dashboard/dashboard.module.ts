// src/dashboard/dashboard.module.ts
import { Module } from '@nestjs/common';
import { DashboardController } from './infrastructure/controllers/dashboard.controller';
import { SoporteRemotoDashboardController } from './infrastructure/controllers/soporte-remoto-dashboard.controller';
import { SoporteInsituDashboardController } from './infrastructure/controllers/soporte-insitu-dashboard.controller';
import { GetAdminDashboardMetricsUseCase } from './application/use-cases/get-admin-dashboard-metrics.use-case';
import { GetSoporteRemotoKpisUseCase } from './application/use-cases/get-soporte-remoto-kpis.use-case';
import { GetSoporteColaTrabajoUseCase } from './application/use-cases/get-soporte-cola-trabajo.use-case';
import { GetSoporteDerivacionesInSituUseCase } from './application/use-cases/get-soporte-derivaciones-insitu.use-case';
import { GetSoporteFlujoTicketsUseCase } from './application/use-cases/get-soporte-flujo-tickets.use-case';
import { GetSoporteInsituKpisUseCase } from './application/use-cases/get-soporte-insitu-kpis.use-case';
import { GetSoporteInsituColaTrabajoUseCase } from './application/use-cases/get-soporte-insitu-cola-trabajo.use-case';
import { GetSoporteInsituFlujoCitasUseCase } from './application/use-cases/get-soporte-insitu-flujo-citas.use-case';
import { DASHBOARD_REPOSITORY } from './domain/ports/dashboard.repository.port';
import { DashboardPrismaRepository } from './infrastructure/adapters/persistence/dashboard-prisma.repository';
import { PrismaService } from '@/common/infrastructure/prisma/prisma.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    AuthModule,
  ],
  // Controllers de los 3 dashboards; el insitu expone /dashboard/soporte-insitu/* solo a SOPORTE_INSITU
  controllers: [DashboardController, SoporteRemotoDashboardController, SoporteInsituDashboardController],
  providers: [
    GetAdminDashboardMetricsUseCase,
    GetSoporteRemotoKpisUseCase,
    GetSoporteColaTrabajoUseCase,
    GetSoporteDerivacionesInSituUseCase,
    GetSoporteFlujoTicketsUseCase,
    // Casos de uso del dashboard insitu (los inyecta SoporteInsituDashboardController)
    GetSoporteInsituKpisUseCase,
    GetSoporteInsituColaTrabajoUseCase,
    GetSoporteInsituFlujoCitasUseCase,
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
    GetSoporteInsituKpisUseCase,
    GetSoporteInsituColaTrabajoUseCase,
    GetSoporteInsituFlujoCitasUseCase,
  ],
})
export class DashboardModule {}