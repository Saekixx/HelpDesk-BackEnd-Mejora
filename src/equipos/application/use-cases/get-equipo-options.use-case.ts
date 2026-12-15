import { GetEquipoOptionsFilterDto } from '@/equipos/domain/dto/get-equipo-options-filter.dto';
import { EquipoOptionItem } from '@/equipos/domain/entities/equipo.entity';
import {
  EQUIPO_REPOSITORY,
  EquipoRepositoryPort,
} from '@/equipos/domain/ports/equipo.repository.port';
import { RolEnum } from '@/auth/domain/enums/rol.enum';
import { Inject, Injectable } from '@nestjs/common';
import { EquipoSolicitanteContext } from './get-equipos.use-case';

@Injectable()
export class GetEquipoOptionsUseCase {
  constructor(
    @Inject(EQUIPO_REPOSITORY)
    private readonly equipoRepository: EquipoRepositoryPort,
  ) {}

  // Opciones ligeras de equipos activos para selectores en cascada. Si el
  // solicitante es CLIENTE_TRABAJADOR, se restringe a sus propios equipos.
  async execute(
    filters?: GetEquipoOptionsFilterDto,
    solicitante?: EquipoSolicitanteContext,
  ): Promise<EquipoOptionItem[]> {
    const esClienteTrabajador =
      solicitante?.role === RolEnum.CLIENTE_TRABAJADOR;

    const scopedFilters: GetEquipoOptionsFilterDto & {
      id_trabajador?: number;
    } = {
      ...(filters || {}),
      ...(esClienteTrabajador && solicitante?.sub
        ? { id_trabajador: Number(solicitante.sub) }
        : {}),
    };

    return this.equipoRepository.getEquipoOptions(scopedFilters);
  }
}