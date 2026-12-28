import type { ExecutionContext, INestApplication } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { JwtAuthGuard } from '@/auth/infrastructure/guards/jwt-auth.guard';
import { RoleGuard } from '@/auth/infrastructure/guards/role.guard';
import { GlobalExceptionFilter } from '@/common/infrastructure/filters/global-exception.filter';
import { AsignarEquipoUseCase } from '@/equipos/application/use-cases/asignar-equipo.use-case';
import { AsignarSoftwareStockUseCase } from '@/equipos/application/use-cases/asignar-software-stock.use-case';
import { CambiarEstadoEquipoUseCase } from '@/equipos/application/use-cases/cambiar-estado-equipo.use-case';
import { CreateEquipoUseCase } from '@/equipos/application/use-cases/create-equipo.use-case';
import { GetEquipoByIdUseCase } from '@/equipos/application/use-cases/get-equipo-by-id.use-case';
import { GetEquipoEstadisticasUseCase } from '@/equipos/application/use-cases/get-equipo-estadisticas.use-case';
import { GetEquipoOptionsUseCase } from '@/equipos/application/use-cases/get-equipo-options.use-case';
import { GetEquiposUseCase } from '@/equipos/application/use-cases/get-equipos.use-case';
import { LiberarEquipoUseCase } from '@/equipos/application/use-cases/liberar-equipo.use-case';
import { MontarComponenteStockUseCase } from '@/equipos/application/use-cases/montar-componente-stock.use-case';
import { ReemplazarComponenteStockUseCase } from '@/equipos/application/use-cases/reemplazar-componente-stock.use-case';
import { ReemplazarSoftwareStockUseCase } from '@/equipos/application/use-cases/reemplazar-software-stock.use-case';
import { RegistrarEInstalarComponenteUseCase } from '@/equipos/application/use-cases/registrar-e-instalar-componente.use-case';
import { RegistrarEReemplazarComponenteUseCase } from '@/equipos/application/use-cases/registrar-e-reemplazar-componente.use-case';
import { RegistrarYAsignarSoftwareUseCase } from '@/equipos/application/use-cases/registrar-y-asignar-software.use-case';
import { RegistrarYReemplazarSoftwareUseCase } from '@/equipos/application/use-cases/registrar-y-reemplazar-software.use-case';
import { EQUIPO_REPOSITORY } from '@/equipos/domain/ports/equipo.repository.port';
import {
  NumeroSerieComponenteDuplicadoException,
  TecnicoResponsableNoDisponibleException,
} from '@/equipos/domain/exceptions/equipo.exceptions';
import { EquipoController } from '@/equipos/infrastructure/controllers/equipo.controller';

// Reproduce el runtime real: el JWT firma `sub` como string aunque
// `JwtPayload.sub` esté tipado como number.
let subDelToken: unknown = '1';

const jwtGuard = {
  canActivate(context: ExecutionContext): boolean {
    context.switchToHttp().getRequest().user = {
      sub: subDelToken,
      userId: subDelToken,
      role: 'Administrador',
    };
    return true;
  },
};

const equipoActivo = { id_equipo: 5, is_active: true };

const bodyInstalar = {
  tipo_componente: 'MEMORIA_RAM',
  marca_modelo: 'Kingston Fury 16GB DDR4',
  numero_serie: 'SN-RAM-2026-00456',
  fecha_compra: '2026-10-05',
  fecha_instalacion: '2026-11-17',
  observaciones: 'Ampliación de memoria',
};

describe('EquipoController - técnico responsable (user.sub como string)', () => {
  let app: INestApplication;
  let repo: Record<string, ReturnType<typeof vi.fn>>;
  let asignarSoftwareStock: { execute: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    subDelToken = '1';
    repo = {
      findById: vi.fn().mockResolvedValue(equipoActivo),
      registrarEInstalarComponente: vi.fn().mockResolvedValue(undefined),
      registrarEReemplazarComponente: vi.fn().mockResolvedValue(undefined),
      montarComponenteStock: vi.fn().mockResolvedValue(undefined),
      reemplazarComponenteStock: vi.fn().mockResolvedValue(undefined),
    };
    asignarSoftwareStock = { execute: vi.fn().mockResolvedValue(undefined) };
    const sinUso = { execute: vi.fn() };

    const moduleRef = await Test.createTestingModule({
      controllers: [EquipoController],
      providers: [
        { provide: EQUIPO_REPOSITORY, useValue: repo },
        RegistrarEInstalarComponenteUseCase,
        RegistrarEReemplazarComponenteUseCase,
        MontarComponenteStockUseCase,
        ReemplazarComponenteStockUseCase,
        {
          provide: AsignarSoftwareStockUseCase,
          useValue: asignarSoftwareStock,
        },
        ...[
          GetEquiposUseCase,
          GetEquipoByIdUseCase,
          GetEquipoOptionsUseCase,
          GetEquipoEstadisticasUseCase,
          CreateEquipoUseCase,
          CambiarEstadoEquipoUseCase,
          LiberarEquipoUseCase,
          AsignarEquipoUseCase,
          RegistrarYAsignarSoftwareUseCase,
          ReemplazarSoftwareStockUseCase,
          RegistrarYReemplazarSoftwareUseCase,
        ].map((provide) => ({ provide, useValue: sinUso })),
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(jwtGuard)
      .overrideGuard(RoleGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('POST /equipos/:id/componentes/registrar-instalar', () => {
    it('convierte sub "1" a number antes de llegar al repositorio (regresión del 500 de Prisma)', async () => {
      const res = await request(app.getHttpServer())
        .post('/equipos/5/componentes/registrar-instalar')
        .send(bodyInstalar);

      expect(res.status).toBe(201);
      expect(repo.registrarEInstalarComponente).toHaveBeenCalledTimes(1);
      const [idEquipo, data] = repo.registrarEInstalarComponente.mock.calls[0];
      expect(idEquipo).toBe(5);
      expect(data.idTecnico).toBe(1);
      expect(typeof data.idTecnico).toBe('number');
    });

    it('entrega las fechas como Date válidos en UTC', async () => {
      await request(app.getHttpServer())
        .post('/equipos/5/componentes/registrar-instalar')
        .send(bodyInstalar);

      const data = repo.registrarEInstalarComponente.mock.calls[0][1];
      expect(data.fechaInstalacion.toISOString()).toBe(
        '2026-11-17T00:00:00.000Z',
      );
      expect(data.fechaCompra.toISOString()).toBe('2026-10-05T00:00:00.000Z');
    });

    it.each(['abc', '0', '-4', '1.5', 'NaN'])(
      'responde 401 y no toca el repositorio si sub es %j',
      async (sub) => {
        subDelToken = sub;

        const res = await request(app.getHttpServer())
          .post('/equipos/5/componentes/registrar-instalar')
          .send(bodyInstalar);

        expect(res.status).toBe(401);
        expect(repo.findById).not.toHaveBeenCalled();
        expect(repo.registrarEInstalarComponente).not.toHaveBeenCalled();
      },
    );

    it('responde 400 con una fecha inexistente (2026-02-30) sin tocar el repositorio', async () => {
      const res = await request(app.getHttpServer())
        .post('/equipos/5/componentes/registrar-instalar')
        .send({ ...bodyInstalar, fecha_instalacion: '2026-02-30' });

      expect(res.status).toBe(400);
      expect(repo.registrarEInstalarComponente).not.toHaveBeenCalled();
    });

    it('responde 404 si el equipo no existe', async () => {
      repo.findById.mockResolvedValue(null);

      const res = await request(app.getHttpServer())
        .post('/equipos/5/componentes/registrar-instalar')
        .send(bodyInstalar);

      expect(res.status).toBe(404);
      expect(res.body.message).toBe('Equipo no encontrado');
    });

    it('responde 409 si el equipo está desactivado', async () => {
      repo.findById.mockResolvedValue({ ...equipoActivo, is_active: false });

      const res = await request(app.getHttpServer())
        .post('/equipos/5/componentes/registrar-instalar')
        .send(bodyInstalar);

      expect(res.status).toBe(409);
    });

    it('responde 409 si el número de serie ya existe', async () => {
      repo.registrarEInstalarComponente.mockRejectedValue(
        new NumeroSerieComponenteDuplicadoException(),
      );

      const res = await request(app.getHttpServer())
        .post('/equipos/5/componentes/registrar-instalar')
        .send(bodyInstalar);

      expect(res.status).toBe(409);
      expect(res.body.message).toContain('número de serie');
    });

    it('responde 404 si el técnico responsable no existe', async () => {
      repo.registrarEInstalarComponente.mockRejectedValue(
        new TecnicoResponsableNoDisponibleException(),
      );

      const res = await request(app.getHttpServer())
        .post('/equipos/5/componentes/registrar-instalar')
        .send(bodyInstalar);

      expect(res.status).toBe(404);
    });
  });

  describe('resto de flujos de hardware', () => {
    it('montar-stock envía idTecnico como number', async () => {
      const res = await request(app.getHttpServer())
        .post('/equipos/5/componentes/montar-stock')
        .send({ id_hardware: 15, fecha_instalacion: '2026-11-17' });

      expect(res.status).toBe(201);
      const args = repo.montarComponenteStock.mock.calls[0];
      expect(args[4]).toBe(1);
      expect(args[2].toISOString()).toBe('2026-11-17T00:00:00.000Z');
    });

    it('reemplazar-stock envía idTecnico como number', async () => {
      const res = await request(app.getHttpServer())
        .post('/equipos/5/componentes/9/reemplazar-stock')
        .send({ id_hardware_nuevo: 15, fecha_reemplazo: '2026-11-17' });

      expect(res.status).toBe(201);
      const args = repo.reemplazarComponenteStock.mock.calls[0];
      expect(args[5]).toBe(1);
      expect(args[3].toISOString()).toBe('2026-11-17T00:00:00.000Z');
    });

    it('registrar-reemplazar envía idTecnico como number', async () => {
      const res = await request(app.getHttpServer())
        .post('/equipos/5/componentes/9/registrar-reemplazar')
        .send({
          tipo_componente: 'MEMORIA_RAM',
          marca_modelo: 'Kingston Fury 16GB DDR4',
          numero_serie: 'SN-RAM-2026-00457',
          fecha_reemplazo: '2026-11-17',
        });

      expect(res.status).toBe(201);
      const [, idActual, data] =
        repo.registrarEReemplazarComponente.mock.calls[0];
      expect(idActual).toBe(9);
      expect(data.idTecnico).toBe(1);
      expect(data.fechaReemplazo.toISOString()).toBe(
        '2026-11-17T00:00:00.000Z',
      );
    });

    it('los endpoints de software también reciben idTecnico como number', async () => {
      const res = await request(app.getHttpServer())
        .post('/equipos/5/software/asignar-stock')
        .send({ id_software: 3, licencia_especifica: 'AAAA-BBBB' });

      expect(res.status).toBe(201);
      expect(asignarSoftwareStock.execute.mock.calls[0][2]).toBe(1);
    });
  });
});
