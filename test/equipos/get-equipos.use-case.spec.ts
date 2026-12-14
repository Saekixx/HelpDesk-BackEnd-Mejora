import { describe, expect, it, vi } from 'vitest';

import { GetEquiposUseCase } from '@/equipos/application/use-cases/get-equipos.use-case';
import { RolEnum } from '@/auth/domain/enums/rol.enum';
import { EstadoEquipo } from '@/equipos/domain/enums/estado-equipo.enum';
import { AsignacionEquipo } from '@/equipos/domain/enums/asignacion-equipo.enum';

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

describe('GetEquiposUseCase', () => {
  it('normaliza page/limit por defecto y delega al repositorio', async () => {
    const repo = createRepoMock();
    const expected = { data: [], total: 0, page: 1, limit: 10, totalPages: 0 };
    repo.findAll.mockResolvedValue(expected);
    const useCase = new GetEquiposUseCase(repo as never);

    const result = await useCase.execute({} as never);

    expect(repo.findAll).toHaveBeenCalledWith({ page: 1, limit: 10 });
    expect(result).toBe(expected);
  });

  it('conserva filtros y no agrega id_trabajador para roles no cliente trabajador', async () => {
    const repo = createRepoMock();
    repo.findAll.mockResolvedValue({ data: [], total: 0, page: 2, limit: 5, totalPages: 0 });
    const useCase = new GetEquiposUseCase(repo as never);

    await useCase.execute(
      {
        search: 'Dell',
        estado: EstadoEquipo.ACTIVO,
        asignacion: AsignacionEquipo.ASIGNADOS,
        page: 2,
        limit: 5,
      },
      { sub: 99, role: RolEnum.ADMINISTRADOR },
    );

    expect(repo.findAll).toHaveBeenCalledWith({
      search: 'Dell',
      estado: EstadoEquipo.ACTIVO,
      asignacion: AsignacionEquipo.ASIGNADOS,
      page: 2,
      limit: 5,
    });
  });

  it('inyecta id_trabajador=sub cuando el solicitante es CLIENTE_TRABAJADOR', async () => {
    const repo = createRepoMock();
    repo.findAll.mockResolvedValue({ data: [], total: 0, page: 1, limit: 10, totalPages: 0 });
    const useCase = new GetEquiposUseCase(repo as never);

    await useCase.execute(
      { search: 'PC', asignacion: AsignacionEquipo.SIN_ASIGNAR },
      { sub: 77, role: RolEnum.CLIENTE_TRABAJADOR },
    );

    expect(repo.findAll).toHaveBeenCalledWith({
      search: 'PC',
      asignacion: AsignacionEquipo.SIN_ASIGNAR,
      page: 1,
      limit: 10,
      id_trabajador: 77,
    });
  });

  it('no inyecta id_trabajador cuando CLIENTE_TRABAJADOR no trae sub válido', async () => {
    const repo = createRepoMock();
    repo.findAll.mockResolvedValue({ data: [], total: 0, page: 1, limit: 10, totalPages: 0 });
    const useCase = new GetEquiposUseCase(repo as never);

    await useCase.execute({}, { sub: 0, role: RolEnum.CLIENTE_TRABAJADOR });

    expect(repo.findAll).toHaveBeenCalledWith({ page: 1, limit: 10 });
  });
});
