import {
  ArgumentsHost,
  CallHandler,
  Catch,
  ExceptionFilter,
  ExecutionContext,
  ForbiddenException,
  HttpException,
  HttpStatus,
  NestInterceptor,
  UnauthorizedException,
  ValidationPipe,
} from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { map, Observable } from 'rxjs';
import request from 'supertest';
import { afterEach, describe, expect, it, vi, type Mock } from 'vitest';

import { RolEnum } from '@/auth/domain/enums/rol.enum';
import { JwtAuthGuard } from '@/auth/infrastructure/guards/jwt-auth.guard';
import { RoleGuard } from '@/auth/infrastructure/guards/role.guard';
import { ROLES_KEY } from '@/auth/infrastructure/decorators/roles.decorator';
import { DomainException } from '@/common/domain/domain.exception';
import { CancelarCitaUseCase } from '@/citas/application/use-case/citas/cancelar-cita.use-case';
import { CompletarCitaUseCase } from '@/citas/application/use-case/citas/completar-cita.use-case';
import { CreateCitaAndDerivateTicketUseCase } from '@/citas/application/use-case/citas/create-cita-and-derivate-ticket.use-case';
import { FindByCitaDetalleUseCase } from '@/citas/application/use-case/citas/find-by-cita-detalle.use-case';
import { GetCitasUseCase } from '@/citas/application/use-case/citas/get-citas.use-case';
import { PonerEnCaminoCitaUseCase } from '@/citas/application/use-case/citas/poner-en-camino-cita.use-case';
import { ReprogramarCitaUseCase } from '@/citas/application/use-case/citas/reprogramar-cita.use-case';
import { CitasSoporteController } from '@/citas/infrastructure/controller/citas-soporte.controller';

class TestDomainException extends DomainException {}

interface Mocks {
  create: { execute: Mock };
  get: { execute: Mock };
  findDetalle: { execute: Mock };
  enCamino: { execute: Mock };
  reprogramar: { execute: Mock };
  completar: { execute: Mock };
  cancelar: { execute: Mock };
}

function createMocks(): Mocks {
  return {
    create: { execute: vi.fn() },
    get: { execute: vi.fn() },
    findDetalle: { execute: vi.fn() },
    enCamino: { execute: vi.fn() },
    reprogramar: { execute: vi.fn() },
    completar: { execute: vi.fn() },
    cancelar: { execute: vi.fn() },
  };
}

class TestResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const status: number = context.switchToHttp().getResponse().statusCode;
    return next.handle().pipe(
      map((result: unknown) => {
        if (
          result !== null &&
          typeof result === 'object' &&
          'message' in result &&
          'data' in result
        ) {
          const body = result as { message: string; data: unknown; meta?: unknown };
          return {
            status,
            message: body.message,
            data: body.data,
            ...(body.meta !== undefined ? { meta: body.meta } : {}),
          };
        }
        return { status, message: 'Operación realizada con éxito', data: result ?? null };
      }),
    );
  }
}

@Catch()
class TestExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<{
      status: (code: number) => { json: (body: unknown) => void };
    }>();
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Error interno del servidor';
    if (exception instanceof DomainException) {
      status = exception.statusCode;
      message = exception.message;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'object' && body !== null && 'message' in body) {
        const value = (body as { message: unknown }).message;
        message = Array.isArray(value) ? value.join(', ') : String(value);
      } else {
        message = exception.message;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }
    response.status(status).json({ status, message, data: null });
  }
}

const reflector = new Reflector();

async function createApp(
  mocks: Mocks,
  authState: { authenticated: boolean; userId: number; role?: string },
): Promise<INestApplication> {
  const jwtGuard = {
    canActivate(context: ExecutionContext): boolean {
      if (!authState.authenticated) {
        throw new UnauthorizedException('Token inválido o expirado');
      }
      const request = context.switchToHttp().getRequest<{ user?: Record<string, unknown> }>();
      request.user = { sub: authState.userId, userId: authState.userId, role: authState.role };
      return true;
    },
  };
  const roleGuard = {
    canActivate(context: ExecutionContext): boolean {
      const requiredRoles = reflector.getAllAndOverride<string[]>(ROLES_KEY, [
        context.getHandler(),
        context.getClass(),
      ]);
      if (!requiredRoles) return true;
      const request = context.switchToHttp().getRequest<{ user?: { role?: string } }>();
      if (!request.user?.role || !requiredRoles.includes(request.user.role)) {
        throw new ForbiddenException('No tienes permisos para acceder a este recurso');
      }
      return true;
    },
  };

  const moduleRef = await Test.createTestingModule({
    controllers: [CitasSoporteController],
    providers: [
      { provide: CreateCitaAndDerivateTicketUseCase, useValue: mocks.create },
      { provide: GetCitasUseCase, useValue: mocks.get },
      { provide: FindByCitaDetalleUseCase, useValue: mocks.findDetalle },
      { provide: PonerEnCaminoCitaUseCase, useValue: mocks.enCamino },
      { provide: ReprogramarCitaUseCase, useValue: mocks.reprogramar },
      { provide: CompletarCitaUseCase, useValue: mocks.completar },
      { provide: CancelarCitaUseCase, useValue: mocks.cancelar },
    ],
  })
    .overrideGuard(JwtAuthGuard)
    .useValue(jwtGuard)
    .overrideGuard(RoleGuard)
    .useValue(roleGuard)
    .compile();

  const app = moduleRef.createNestApplication();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalInterceptors(new TestResponseInterceptor());
  app.useGlobalFilters(new TestExceptionFilter());
  await app.init();
  return app;
}

describe('CitasSoporteController', () => {
  let app: INestApplication;
  let mocks: Mocks;

  afterEach(async () => {
    if (app) await app.close();
  });

  it('GET /citas-soporte pasa filtros de scoping y devuelve meta en el sobre', async () => {
    mocks = createMocks();
    app = await createApp(mocks, { authenticated: true, userId: 1, role: RolEnum.ADMINISTRADOR });
    mocks.get.execute.mockResolvedValue({
      data: [{ id_cita: 1 }],
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
    });

    const response = await request(app.getHttpServer())
      .get('/citas-soporte')
      .query({
        search: 'Luis',
        id_cliente: 2,
        id_sucursal: 3,
        soporte_tecnico: 4,
        soporte_insitu: 5,
        cliente_trabajador: 6,
        estado: 'Pendiente',
        page: 1,
        limit: 10,
      })
      .expect(200);

    expect(mocks.get.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        search: 'Luis',
        id_cliente: 2,
        id_sucursal: 3,
        soporte_tecnico: 4,
        soporte_insitu: 5,
        cliente_trabajador: 6,
        estado: 'Pendiente',
        page: 1,
        limit: 10,
      }),
    );
    expect(response.body).toEqual({
      status: 200,
      message: 'Citas de soporte obtenidas correctamente',
      data: [{ id_cita: 1 }],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });
  });

  it('GET /citas-soporte permite CLIENTE_TRABAJADOR (rol autorizado)', async () => {
    mocks = createMocks();
    app = await createApp(mocks, { authenticated: true, userId: 77, role: RolEnum.CLIENTE_TRABAJADOR });
    mocks.get.execute.mockResolvedValue({ data: [], page: 1, limit: 10, total: 0, totalPages: 0 });

    await request(app.getHttpServer()).get('/citas-soporte').expect(200);

    expect(mocks.get.execute).toHaveBeenCalledOnce();
  });

  it('GET /citas-soporte devuelve 403 para rol no autorizado', async () => {
    mocks = createMocks();
    app = await createApp(mocks, { authenticated: true, userId: 77, role: RolEnum.CLIENTE_SUCURSAL });

    const response = await request(app.getHttpServer()).get('/citas-soporte').expect(403);

    expect(response.body.data).toBeNull();
    expect(mocks.get.execute).not.toHaveBeenCalled();
  });

  it('GET /citas-soporte/:id pasa solicitante al caso de uso', async () => {
    mocks = createMocks();
    app = await createApp(mocks, { authenticated: true, userId: 77, role: RolEnum.CLIENTE_TRABAJADOR });
    mocks.findDetalle.execute.mockResolvedValue({ id_cita: 9 });

    const response = await request(app.getHttpServer()).get('/citas-soporte/9').expect(200);

    expect(mocks.findDetalle.execute).toHaveBeenCalledWith(
      9,
      expect.objectContaining({ sub: 77, role: RolEnum.CLIENTE_TRABAJADOR }),
    );
    expect(response.body.data).toEqual({ id_cita: 9 });
  });

  it('GET /citas-soporte/:id convierte ForbiddenException a 403', async () => {
    mocks = createMocks();
    app = await createApp(mocks, { authenticated: true, userId: 77, role: RolEnum.CLIENTE_TRABAJADOR });
    mocks.findDetalle.execute.mockRejectedValue(
      new ForbiddenException('No tienes permiso para consultar el detalle de esta cita'),
    );

    const response = await request(app.getHttpServer()).get('/citas-soporte/9').expect(403);

    expect(response.body).toEqual({
      status: 403,
      message: 'No tienes permiso para consultar el detalle de esta cita',
      data: null,
    });
  });

  it('GET /citas-soporte/:id devuelve 401 sin autenticación', async () => {
    mocks = createMocks();
    app = await createApp(mocks, { authenticated: false, userId: 77, role: RolEnum.CLIENTE_TRABAJADOR });

    const response = await request(app.getHttpServer()).get('/citas-soporte/9').expect(401);

    expect(response.body.status).toBe(401);
    expect(mocks.findDetalle.execute).not.toHaveBeenCalled();
  });

  it('GET /citas-soporte rechaza query inválida con 400', async () => {
    mocks = createMocks();
    app = await createApp(mocks, { authenticated: true, userId: 1, role: RolEnum.ADMINISTRADOR });

    const response = await request(app.getHttpServer())
      .get('/citas-soporte')
      .query({ estado: 'INVALIDO', extra: 'x' })
      .expect(400);

    expect(response.body.status).toBe(400);
    expect(mocks.get.execute).not.toHaveBeenCalled();
  });

  it('propaga DomainException del caso de uso en listado', async () => {
    mocks = createMocks();
    app = await createApp(mocks, { authenticated: true, userId: 1, role: RolEnum.ADMINISTRADOR });
    mocks.get.execute.mockRejectedValue(new TestDomainException('Filtro inválido', 422));

    const response = await request(app.getHttpServer()).get('/citas-soporte').expect(422);

    expect(response.body).toEqual({ status: 422, message: 'Filtro inválido', data: null });
  });
});
