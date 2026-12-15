import { describe, expect, it, vi } from 'vitest';

import {
  GetEquipoByIdUseCase,
  PASSWORD_ENMASCARADA,
} from '@/equipos/application/use-cases/get-equipo-by-id.use-case';
import { RolEnum } from '@/auth/domain/enums/rol.enum';
import { EquipoNotFoundException } from '@/equipos/domain/exceptions/equipo.exceptions';

function createRepoMock() {
  return {
    findAll: vi.fn(),
    findById: vi.fn(),
    findDetailById: vi.fn(),
    getEquipoOptions: vi.fn(),
    getEstadisticas: vi.fn(),
    create: vi.fn(),
    toggleEstado: vi.fn(),
    release: vi.fn(),
    assign: vi.fn(),
    existsByNumSerie: vi.fn(),
    isEquipoOwnedByUsuario: vi.fn(),
    montarComponenteStock: vi.fn(),
    registrarEInstalarComponente: vi.fn(),
    reemplazarComponenteStock: vi.fn(),
    registrarEReemplazarComponente: vi.fn(),
    findSoftwareClienteById: vi.fn(),
    asignarSoftwareStock: vi.fn(),
    registrarYAsignarSoftware: vi.fn(),
    findSoftwareEquipoById: vi.fn(),
    reemplazarSoftwareStock: vi.fn(),
    registrarYReemplazarSoftware: vi.fn(),
  };
}

describe('GetEquipoByIdUseCase', () => {
  const detalle = {
    id_equipo: 5,
    nombre_equipo: 'PC-05',
    software: [
      { id: 1, password_enc: 'secreto', nombre_software: 'Office' },
      { id: 2, password_enc: null, nombre_software: 'Antivirus' },
    ],
  };

  it('ADMINISTRADOR recibe el detalle con passwords sin enmascarar', async () => {
    const repo = createRepoMock();
    repo.findDetailById.mockResolvedValue(detalle);
    const useCase = new GetEquipoByIdUseCase(repo as never);

    const result = await useCase.execute(5, {
      sub: 1,
      role: RolEnum.ADMINISTRADOR,
    });

    expect(repo.isEquipoOwnedByUsuario).not.toHaveBeenCalled();
    expect(result.software[0].password_enc).toBe('secreto');
  });

  it('SOPORTE_TECNICO recibe passwords enmascaradas (si existen)', async () => {
    const repo = createRepoMock();
    repo.findDetailById.mockResolvedValue(detalle);
    const useCase = new GetEquipoByIdUseCase(repo as never);

    const result = await useCase.execute(5, {
      sub: 2,
      role: RolEnum.SOPORTE_TECNICO,
    });

    expect(result.software[0].password_enc).toBe(PASSWORD_ENMASCARADA);
    expect(result.software[1].password_enc).toBeNull();
  });

  it('CLIENTE_TRABAJADOR dueño del equipo puede ver detalle (password enmascarada)', async () => {
    const repo = createRepoMock();
    repo.isEquipoOwnedByUsuario.mockResolvedValue(true);
    repo.findDetailById.mockResolvedValue(detalle);
    const useCase = new GetEquipoByIdUseCase(repo as never);

    const result = await useCase.execute(5, {
      sub: 77,
      role: RolEnum.CLIENTE_TRABAJADOR,
    });

    expect(repo.isEquipoOwnedByUsuario).toHaveBeenCalledWith(5, 77);
    expect(repo.findDetailById).toHaveBeenCalledWith(5);
    expect(result.software[0].password_enc).toBe(PASSWORD_ENMASCARADA);
  });

  it('CLIENTE_TRABAJADOR ajeno recibe 404 y no consulta el detalle', async () => {
    const repo = createRepoMock();
    repo.isEquipoOwnedByUsuario.mockResolvedValue(false);
    const useCase = new GetEquipoByIdUseCase(repo as never);

    await expect(
      useCase.execute(5, { sub: 77, role: RolEnum.CLIENTE_TRABAJADOR }),
    ).rejects.toBeInstanceOf(EquipoNotFoundException);
    expect(repo.findDetailById).not.toHaveBeenCalled();
  });

  it('CLIENTE_TRABAJADOR sin sub válido recibe 404', async () => {
    const repo = createRepoMock();
    const useCase = new GetEquipoByIdUseCase(repo as never);

    await expect(
      useCase.execute(5, {
        sub: undefined,
        role: RolEnum.CLIENTE_TRABAJADOR,
      }),
    ).rejects.toBeInstanceOf(EquipoNotFoundException);
    expect(repo.isEquipoOwnedByUsuario).not.toHaveBeenCalled();
  });

  it('lanza EquipoNotFoundException cuando el detalle no existe', async () => {
    const repo = createRepoMock();
    repo.findDetailById.mockResolvedValue(null);
    const useCase = new GetEquipoByIdUseCase(repo as never);

    await expect(
      useCase.execute(999, { sub: 1, role: RolEnum.ADMINISTRADOR }),
    ).rejects.toBeInstanceOf(EquipoNotFoundException);
  });
});
