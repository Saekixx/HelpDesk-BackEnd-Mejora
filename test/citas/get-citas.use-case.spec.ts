import { describe, expect, it, vi } from 'vitest';

import { GetCitasUseCase } from '@/citas/application/use-case/citas/get-citas.use-case';

describe('GetCitasUseCase', () => {
  it('delega filtros al repositorio incluyendo scoping por rol/actor', async () => {
    const repo = {
      findAllWithFilters: vi.fn().mockResolvedValue({
        data: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
      }),
    };
    const useCase = new GetCitasUseCase(repo as never);
    const filters = {
      search: 'Luis',
      id_cliente: 1,
      id_sucursal: 2,
      soporte_tecnico: 3,
      soporte_insitu: 4,
      cliente_trabajador: 5,
      estado: 'Pendiente' as const,
      page: 1,
      limit: 10,
    };

    const result = await useCase.execute(filters);

    expect(repo.findAllWithFilters).toHaveBeenCalledWith(filters);
    expect(result.total).toBe(0);
  });
});
