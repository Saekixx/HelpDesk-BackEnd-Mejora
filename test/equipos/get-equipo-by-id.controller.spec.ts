import type { INestApplication } from '@nestjs/common';
import { NotFoundException } from '@nestjs/common';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';

import { RolEnum } from '@/auth/domain/enums/rol.enum';
import { EquipoNotFoundException } from '@/equipos/domain/exceptions/equipo.exceptions';
import {
  adminAuthState,
  createEquiposMocks,
  createEquiposTestApp,
  EQUIPOS_READ_ROLES,
  expectEquiposGuards,
  type EquiposUseCaseMocks,
} from './helpers';

describe('EquipoController - GET /equipos/:id', () => {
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

  it('devuelve 200 con detalle y pasa id + solicitante al caso de uso', async () => {
    await setup();
    const detalle = { id_equipo: 5, nombre_equipo: 'PC-05' };
    mocks.getEquipoById.execute.mockResolvedValue(detalle);

    const response = await request(app.getHttpServer())
      .get('/equipos/5')
      .expect(200);

    expect(mocks.getEquipoById.execute).toHaveBeenCalledWith(
      5,
      expect.objectContaining({ sub: 99, role: RolEnum.ADMINISTRADOR }),
    );
    expect(response.body).toEqual({
      status: 200,
      message: 'Equipo obtenido exitosamente',
      data: detalle,
    });
  });

  it('exige guards y permite CLIENTE_TRABAJADOR (scoping en caso de uso)', async () => {
    await setup(adminAuthState({ userId: 77, role: RolEnum.CLIENTE_TRABAJADOR }));
    expectEquiposGuards('findOne', EQUIPOS_READ_ROLES);
    mocks.getEquipoById.execute.mockResolvedValue({ id_equipo: 5 });

    await request(app.getHttpServer()).get('/equipos/5').expect(200);

    expect(mocks.getEquipoById.execute).toHaveBeenCalledWith(
      5,
      expect.objectContaining({ sub: 77, role: RolEnum.CLIENTE_TRABAJADOR }),
    );
  });

  it('devuelve 401 sin autenticación', async () => {
    await setup(adminAuthState({ authenticated: false }));

    const response = await request(app.getHttpServer())
      .get('/equipos/5')
      .expect(401);

    expect(response.body.status).toBe(401);
    expect(mocks.getEquipoById.execute).not.toHaveBeenCalled();
  });

  it('devuelve 403 para rol no autorizado', async () => {
    await setup(adminAuthState({ role: RolEnum.CLIENTE_EMPRESA }));

    const response = await request(app.getHttpServer())
      .get('/equipos/5')
      .expect(403);

    expect(response.body.data).toBeNull();
    expect(mocks.getEquipoById.execute).not.toHaveBeenCalled();
  });

  it('rechaza id no numérico con 400', async () => {
    await setup();

    const response = await request(app.getHttpServer())
      .get('/equipos/abc')
      .expect(400);

    expect(response.body.status).toBe(400);
    expect(mocks.getEquipoById.execute).not.toHaveBeenCalled();
  });

  it('convierte EquipoNotFoundException (404) cuando el caso de uso bloquea acceso o no existe', async () => {
    await setup(adminAuthState({ userId: 77, role: RolEnum.CLIENTE_TRABAJADOR }));
    mocks.getEquipoById.execute.mockRejectedValue(new EquipoNotFoundException());

    const response = await request(app.getHttpServer())
      .get('/equipos/5')
      .expect(404);

    expect(response.body).toEqual({
      status: 404,
      message: 'Equipo no encontrado',
      data: null,
    });
  });

  it('convierte NotFoundException de NestJS en 404', async () => {
    await setup();
    mocks.getEquipoById.execute.mockRejectedValue(
      new NotFoundException('Equipo no encontrado'),
    );

    const response = await request(app.getHttpServer())
      .get('/equipos/5')
      .expect(404);

    expect(response.body.data).toBeNull();
  });
});
