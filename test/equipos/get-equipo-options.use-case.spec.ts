import { describe, expect, it, vi } from 'vitest';

import { GetEquipoOptionsUseCase } from '@/equipos/application/use-cases/get-equipo-options.use-case';
import { RolEnum } from '@/auth/domain/enums/rol.enum';
import { EstadoEquipo } from '@/equipos/domain/enums/estado-equipo.enum';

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

describe('GetEquipoOptionsUseCase', () => {
  it('pasa filtros al repositorio sin scoping para roles no cliente trabajador', async () => {
    const repo = createRepoMock();
    const expected = [{ id_equipo: 1 }];
    repo.getEquipoOptions.mockResolvedValue(expected);
    const useCase = new GetEquipoOptionsUseCase(repo as never);

    const result = await useCase.execute(
      { id_cliente: 1, estado: EstadoEquipo.ACTIVO, search: 'Dell' },
      { sub: 1, role: RolEnum.ADMINISTRADOR },
    );

    expect(repo.getEquipoOptions).toHaveBeenCalledWith({
      id_cliente: 1,
      estado: EstadoEquipo.ACTIVO,
      search: 'Dell',
    });
    expect(result).toBe(expected);
  });

  it('inyecta id_trabajador para CLIENTE_TRABAJADOR', async () => {
    const repo = createRepoMock();
    repo.getEquipoOptions.mockResolvedValue([]);
    const useCase = new GetEquipoOptionsUseCase(repo as never);

    await useCase.execute(
      { id_cliente: 2 },
      { sub: 77, role: RolEnum.CLIENTE_TRABAJADOR },
    );

    expect(repo.getEquipoOptions).toHaveBeenCalledWith({
      id_cliente: 2,
      id_trabajador: 77,
    });
  });

  it('acepta filtros undefined y aplica solo scoping cuando corresponde', async () => {
    const repo = createRepoMock();
    repo.getEquipoOptions.mockResolvedValue([]);
    const useCase = new GetEquipoOptionsUseCase(repo as never);

    await useCase.execute(undefined, {
      sub: 77,
      role: RolEnum.CLIENTE_TRABAJADOR,
    });

    expect(repo.getEquipoOptions).toHaveBeenCalledWith({ id_trabajador: 77 });
  });
});
