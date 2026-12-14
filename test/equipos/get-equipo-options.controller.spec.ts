import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';

import { RolEnum } from '@/auth/domain/enums/rol.enum';
import { EstadoEquipo } from '@/equipos/domain/enums/estado-equipo.enum';
import {
  adminAuthState,
  createEquiposMocks,
  createEquiposTestApp,
  EQUIPOS_READ_ROLES,
  expectEquiposGuards,
  TestDomainException,
  type EquiposUseCaseMocks,
} from './helpers';

describe('EquipoController - GET /equipos/options', () => {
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

  it('devuelve 200 con opciones y pasa filtros + solicitante al caso de uso', async () => {
    await setup();
    const options = [{ id_equipo: 1, nombre_equipo: 'PC-01' }];
    mocks.getEquipoOptions.execute.mockResolvedValue(options);

    const response = await request(app.getHttpServer())
      .get('/equipos/options')
      .query({ id_cliente: 1, id_sucursal: 2, id_area: 3, estado: EstadoEquipo.ACTIVO, search: ' Dell ' })
      .expect(200);

    expect(mocks.getEquipoOptions.execute).toHaveBeenCalledWith(
      {
        id_cliente: 1,
        id_sucursal: 2,
        id_area: 3,
        estado: EstadoEquipo.ACTIVO,
        search: 'Dell',
      },
      expect.objectContaining({ sub: 99, role: RolEnum.ADMINISTRADOR }),
    );
    expect(response.body).toEqual({
      status: 200,
      message: 'Opciones de equipos obtenidas exitosamente',
      data: options,
    });
  });

  it('exige guards y permite CLIENTE_TRABAJADOR con scoping por solicitante', async () => {
    await setup(adminAuthState({ userId: 77, role: RolEnum.CLIENTE_TRABAJADOR }));
    expectEquiposGuards('getEquipoOptions', EQUIPOS_READ_ROLES);
    mocks.getEquipoOptions.execute.mockResolvedValue([]);

    await request(app.getHttpServer()).get('/equipos/options').expect(200);

    expect(mocks.getEquipoOptions.execute).toHaveBeenCalledWith(
      {},
      expect.objectContaining({ sub: 77, role: RolEnum.CLIENTE_TRABAJADOR }),
    );
  });

  it('devuelve 401 sin autenticación', async () => {
    await setup(adminAuthState({ authenticated: false }));

    const response = await request(app.getHttpServer())
      .get('/equipos/options')
      .expect(401);

    expect(response.body.status).toBe(401);
    expect(mocks.getEquipoOptions.execute).not.toHaveBeenCalled();
  });

  it('devuelve 403 para rol no autorizado', async () => {
    await setup(adminAuthState({ role: RolEnum.CLIENTE_EMPRESA }));

    const response = await request(app.getHttpServer())
      .get('/equipos/options')
      .expect(403);

    expect(response.body.data).toBeNull();
    expect(mocks.getEquipoOptions.execute).not.toHaveBeenCalled();
  });

  it('rechaza query inválida/campo extra con 400', async () => {
    await setup();

    const response = await request(app.getHttpServer())
      .get('/equipos/options')
      .query({ estado: 'INVALIDO', extra: 'x' })
      .expect(400);

    expect(response.body.status).toBe(400);
    expect(mocks.getEquipoOptions.execute).not.toHaveBeenCalled();
  });

  it('convierte DomainException del caso de uso en respuesta de error con data null', async () => {
    await setup();
    mocks.getEquipoOptions.execute.mockRejectedValue(
      new TestDomainException('Error de opciones', 422),
    );

    const response = await request(app.getHttpServer())
      .get('/equipos/options')
      .expect(422);

    expect(response.body).toEqual({
      status: 422,
      message: 'Error de opciones',
      data: null,
    });
  });
});
