import { CallHandler, ExecutionContext } from '@nestjs/common';
import { of, lastValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';

import { ResponseInterceptor } from '@/common/infrastructure/interceptors/response.interceptor';

function createContext(statusCode = 200): ExecutionContext {
  return {
    switchToHttp: () => ({
      getResponse: () => ({ statusCode }),
    }),
  } as unknown as ExecutionContext;
}

function createCallHandler(result: unknown): CallHandler {
  return {
    handle: () => of(result),
  } as CallHandler;
}

describe('ResponseInterceptor', () => {
  const interceptor = new ResponseInterceptor<unknown>();

  it('envuelve un string como mensaje con data null', async () => {
    const response = await lastValueFrom(
      interceptor.intercept(createContext(201), createCallHandler('ok')),
    );

    expect(response).toEqual({ status: 201, message: 'ok', data: null });
  });

  it('conserva message, data y meta cuando el controlador los devuelve', async () => {
    const response = await lastValueFrom(
      interceptor.intercept(
        createContext(200),
        createCallHandler({
          message: 'Equipos obtenidos exitosamente',
          data: { data: [{ id_equipo: 1 }], meta: { page: 1, limit: 10 } },
          meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
        }),
      ),
    );

    expect(response).toEqual({
      status: 200,
      message: 'Equipos obtenidos exitosamente',
      data: { data: [{ id_equipo: 1 }], meta: { page: 1, limit: 10 } },
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });
  });

  it('no agrega meta cuando el controlador no la incluye', async () => {
    const response = await lastValueFrom(
      interceptor.intercept(
        createContext(200),
        createCallHandler({ message: 'Detalle', data: { id: 7 } }),
      ),
    );

    expect(response).toEqual({
      status: 200,
      message: 'Detalle',
      data: { id: 7 },
    });
    expect(response).not.toHaveProperty('meta');
  });

  it('conserva meta null/objetos vacíos cuando vienen definidos explícitamente', async () => {
    const response = await lastValueFrom(
      interceptor.intercept(
        createContext(200),
        createCallHandler({ message: 'Listado', data: [], meta: {} }),
      ),
    );

    expect(response).toEqual({
      status: 200,
      message: 'Listado',
      data: [],
      meta: {},
    });
  });

  it('envuelve datos directos con mensaje por defecto', async () => {
    const response = await lastValueFrom(
      interceptor.intercept(createContext(200), createCallHandler([{ id: 1 }])),
    );

    expect(response).toEqual({
      status: 200,
      message: 'Operación realizada con éxito',
      data: [{ id: 1 }],
    });
  });

  it('convierte undefined/null en data null en la respuesta directa', async () => {
    const undefinedResponse = await lastValueFrom(
      interceptor.intercept(createContext(204), createCallHandler(undefined)),
    );
    const nullResponse = await lastValueFrom(
      interceptor.intercept(createContext(200), createCallHandler(null)),
    );

    expect(undefinedResponse).toEqual({
      status: 204,
      message: 'Operación realizada con éxito',
      data: null,
    });
    expect(nullResponse).toEqual({
      status: 200,
      message: 'Operación realizada con éxito',
      data: null,
    });
  });
});
