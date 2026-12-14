import { Inject, Injectable } from '@nestjs/common';
import {
  EQUIPO_REPOSITORY,
  EquipoRepositoryPort,
  PaginatedEquiposResult,
} from '@/equipos/domain/ports/equipo.repository.port';
import { GetEquiposFilterDto } from '@/equipos/domain/dto/get-equipos-filter.dto';
import { RolEnum } from '@/auth/domain/enums/rol.enum';

export interface EquipoSolicitanteContext {
  sub: number;
  role: string;
}

@Injectable()
export class GetEquiposUseCase {
  constructor(
    @Inject(EQUIPO_REPOSITORY)
    private readonly equipoRepository: EquipoRepositoryPort,
  ) {}

  async execute(
    filter: GetEquiposFilterDto,
    solicitante?: EquipoSolicitanteContext,
  ): Promise<PaginatedEquiposResult> {
    const esClienteTrabajador =
      solicitante?.role === RolEnum.CLIENTE_TRABAJADOR;

    const normalizedFilter: GetEquiposFilterDto & { id_trabajador?: number } = {
      ...filter,
      page: filter.page ?? 1,
      limit: filter.limit ?? 10,
      ...(esClienteTrabajador && solicitante?.sub
        ? { id_trabajador: Number(solicitante.sub) }
        : {}),
    };

    return await this.equipoRepository.findAll(normalizedFilter);
  }
}