import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';

import { RolEnum } from '@/auth/domain/enums/rol.enum';
import { EquipoController } from '@/equipos/infrastructure/controllers/equipo.controller';
import { EstadoEquipo } from '@/equipos/domain/enums/estado-equipo.enum';
import { AsignacionEquipo } from '@/equipos/domain/enums/asignacion-equipo.enum';
import {
  adminAuthState,
  createEquiposMocks,
  createEquiposTestApp,
  EQUIPOS_READ_ROLES,
  expectEquiposGuards,
  TestDomainException,
  type EquiposUseCaseMocks,
} from './helpers';

describe('EquipoController - GET /equipos', () => {
  let app: INestApplication;
  let mocks: EquiposUseCaseMocks;

  async function setup(state = adminAuthState()): Promise<INestApplication> {
    mocks = createEquiposMocks();
    app = await createEquiposTestApp(mocks, state);
    return app;
  }

  afterEach(async () => {
    if (app) await app.close();
  });

  it('devuelve 200 con data y meta en el sobre estándar y pasa filtros + solicitante al caso de uso', async () => {
    await setup();
    const paginated = {
      data: [{ id_equipo: 1, nombre_equipo: 'PC-01' }],
      total: 1,
      page: 2,
      limit: 5,
      totalPages: 1,
    };
    mocks.getEquipos.execute.mockResolvedValue(paginated);

    const response = await request(app.getHttpServer())
      .get('/equipos')
      .query({
        id_cliente: 3,
        id_sucursal: 4,
        id_area: 5,
        search: ' Dell ',
        estado: EstadoEquipo.ACTIVO,
        asignacion: AsignacionEquipo.ASIGNADOS,
        page: 2,
        limit: 5,
      })
      .expect(200);

    expect(mocks.getEquipos.execute).toHaveBeenCalledWith(
      {
        id_cliente: 3,
        id_sucursal: 4,
        id_area: 5,
        search: 'Dell',
        estado: EstadoEquipo.ACTIVO,
        asignacion: AsignacionEquipo.ASIGNADOS,
        page: 2,
        limit: 5,
      },
      expect.objectContaining({ sub: 99, role: RolEnum.ADMINISTRADOR }),
    );
    expect(response.body).toEqual({
      status: 200,
      message: 'Equipos obtenidos exitosamente',
      data: {
        data: paginated.data,
        meta: { total: 1, page: 2, limit: 5, totalPages: 1 },
      },
    });
  });

  it('aplica page=1 y limit=10 por defecto', async () => {
    await setup();
    mocks.getEquipos.execute.mockResolvedValue({
      data: [],
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0,
    });

    await request(app.getHttpServer()).get('/equipos').expect(200);

    expect(mocks.getEquipos.execute).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, limit: 10 }),
      expect.any(Object),
    );
  });

  it('exige JwtAuthGuard + RoleGuard y permite CLIENTE_TRABAJADOR en lectura', async () => {
    await setup(adminAuthState({ userId: 77, role: RolEnum.CLIENTE_TRABAJADOR }));
    expectEquiposGuards('findAll', EQUIPOS_READ_ROLES);
    mocks.getEquipos.execute.mockResolvedValue({
      data: [],
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0,
    });

    await request(app.getHttpServer()).get('/equipos').expect(200);

    expect(mocks.getEquipos.execute).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({ sub: 77, role: RolEnum.CLIENTE_TRABAJADOR }),
    );
  });

  it('devuelve 401 sin autenticación y no llama al caso de uso', async () => {
    await setup(adminAuthState({ authenticated: false }));

    const response = await request(app.getHttpServer())
      .get('/equipos')
      .expect(401);

    expect(response.body).toEqual({
      status: 401,
      message: 'Token inválido o expirado',
      data: null,
    });
    expect(mocks.getEquipos.execute).not.toHaveBeenCalled();
  });

  it('devuelve 403 para un rol no autorizado', async () => {
    await setup(adminAuthState({ role: RolEnum.CLIENTE_SUCURSAL }));

    const response = await request(app.getHttpServer())
      .get('/equipos')
      .expect(403);

    expect(response.body.status).toBe(403);
    expect(response.body.data).toBeNull();
    expect(mocks.getEquipos.execute).not.toHaveBeenCalled();
  });

  it('rechaza filtros inválidos y campos extra con 400', async () => {
    await setup();

    const response = await request(app.getHttpServer())
      .get('/equipos')
      .query({ page: 0, estado: 'INVALIDO', extra: 'x' })
      .expect(400);

    expect(response.body.status).toBe(400);
    expect(response.body.data).toBeNull();
    expect(response.body.message).toContain('property extra should not exist');
    expect(mocks.getEquipos.execute).not.toHaveBeenCalled();
  });

  it('convierte DomainException del caso de uso en 422 con data null', async () => {
    await setup();
    mocks.getEquipos.execute.mockRejectedValue(
      new TestDomainException('Filtro inválido', 422),
    );

    const response = await request(app.getHttpServer())
      .get('/equipos')
      .expect(422);

    expect(response.body).toEqual({
      status: 422,
      message: 'Filtro inválido',
      data: null,
    });
  });
});
