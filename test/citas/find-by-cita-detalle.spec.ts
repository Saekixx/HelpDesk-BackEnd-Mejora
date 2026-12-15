import { ForbiddenException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';

import { FindByCitaDetalleUseCase } from '@/citas/application/use-case/citas/find-by-cita-detalle.use-case';
import { RolEnum } from '@/auth/domain/enums/rol.enum';

import { createCitasRepositoryMocks } from './helpers';

describe('FindByCitaDetalleUseCase', () => {
  const idCita = 55;

  function createUseCase() {
    const mocks = createCitasRepositoryMocks();
    const useCase = new FindByCitaDetalleUseCase(mocks.citaRepository as never);
    return { useCase, mocks };
  }

  it('devuelve el detalle cuando existe para un usuario no CLIENTE_TRABAJADOR', async () => {
    const { useCase, mocks } = createUseCase();
    const detalle = { id_cita: idCita, estado: 'Pendiente' };
    mocks.citaRepository.findDetailById.mockResolvedValue(detalle);

    const result = await useCase.execute(idCita, {
      sub: 1,
      role: RolEnum.ADMINISTRADOR,
    });

    expect(mocks.citaRepository.findDetailById).toHaveBeenCalledWith(idCita);
    expect(result).toBe(detalle);
  });

  it('retorna "Cita no encontrada" cuando el repositorio no devuelve detalle', async () => {
    const { useCase, mocks } = createUseCase();
    mocks.citaRepository.findDetailById.mockResolvedValue(null);

    const result = await useCase.execute(idCita, {
      sub: 1,
      role: RolEnum.SOPORTE_TECNICO,
    });

    expect(result).toBe('Cita no encontrada');
  });

  it('permite a CLIENTE_TRABAJADOR ver el detalle de su propia cita (owner por tickets.id_trabajador)', async () => {
    const { useCase, mocks } = createUseCase();
    const detalle = {
      id_cita: idCita,
      tickets: { id_trabajador: 77 },
    };
    mocks.citaRepository.findDetailById.mockResolvedValue(detalle);

    const result = await useCase.execute(idCita, {
      sub: 77,
      role: RolEnum.CLIENTE_TRABAJADOR,
    });

    expect(result).toBe(detalle);
  });

  it('permite owner resuelto por tickets.usuarios_tickets_id_trabajadorTousuarios.id_usuario', async () => {
    const { useCase, mocks } = createUseCase();
    const detalle = {
      id_cita: idCita,
      tickets: { usuarios_tickets_id_trabajadorTousuarios: { id_usuario: 77 } },
    };
    mocks.citaRepository.findDetailById.mockResolvedValue(detalle);

    await expect(
      useCase.execute(idCita, { sub: 77, role: RolEnum.CLIENTE_TRABAJADOR }),
    ).resolves.toBe(detalle);
  });

  it('lanza ForbiddenException cuando CLIENTE_TRABAJADOR consulta una cita ajena', async () => {
    const { useCase, mocks } = createUseCase();
    mocks.citaRepository.findDetailById.mockResolvedValue({
      id_cita: idCita,
      tickets: { id_trabajador: 88 },
    });

    const promise = useCase.execute(idCita, {
      sub: 77,
      role: RolEnum.CLIENTE_TRABAJADOR,
    });

    await expect(promise).rejects.toBeInstanceOf(ForbiddenException);
    await expect(promise).rejects.toThrow(
      'No tienes permiso para consultar el detalle de esta cita',
    );
  });

  it('lanza ForbiddenException cuando CLIENTE_TRABAJADOR no tiene owner resoluble', async () => {
    const { useCase, mocks } = createUseCase();
    mocks.citaRepository.findDetailById.mockResolvedValue({
      id_cita: idCita,
      tickets: {},
    });

    await expect(
      useCase.execute(idCita, { sub: 77, role: RolEnum.CLIENTE_TRABAJADOR }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('no restringe cuando no se envía solicitante (compatibilidad interna)', async () => {
    const { useCase, mocks } = createUseCase();
    const detalle = { id_cita: idCita };
    mocks.citaRepository.findDetailById.mockResolvedValue(detalle);

    await expect(useCase.execute(idCita)).resolves.toBe(detalle);
  });
});
