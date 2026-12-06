import { Inject, Injectable } from '@nestjs/common';
import {
  EQUIPO_REPOSITORY,
  EquipoRepositoryPort,
} from '@/equipos/domain/ports/equipo.repository.port';
import { AsignarSoftwareStockDto } from '@/equipos/domain/dto/asignar-software-stock.dto';
import {
  EquipoInactivoParaSoftwareException,
  EquipoNotFoundException,
  SoftwareNoPerteneceAClienteException,
  SoftwareNotFoundException,
} from '@/equipos/domain/exceptions/equipo.exceptions';

@Injectable()
export class AsignarSoftwareStockUseCase {
  constructor(
    @Inject(EQUIPO_REPOSITORY)
    private readonly equipoRepository: EquipoRepositoryPort,
  ) {}

  /**
   * Asigna al equipo una licencia de software que está en stock.
   *
   * Reglas de este caso de uso: el equipo debe existir y estar activo, y el
   * software debe pertenecer al mismo cliente del equipo (aislamiento
   * multi-tenant); un software sin cliente es compartido y se admite. Que el
   * software esté activo y con cupo, y que la licencia específica no esté
   * duplicada, lo valida el repositorio dentro de la transacción para que la
   * reserva del cupo sea atómica.
   *
   * Errores de dominio: 404 si el equipo o el software no existen (o el
   * software no está activo), 400 si el software es de otro cliente, y 409 si
   * el equipo está desactivado, no quedan cupos o la licencia ya está asignada.
   */
  async execute(
    idEquipo: number,
    dto: AsignarSoftwareStockDto,
    idTecnico?: number,
  ): Promise<void> {
    const equipo = await this.equipoRepository.findById(idEquipo);
    if (!equipo) throw new EquipoNotFoundException();
    if (!equipo.is_active) throw new EquipoInactivoParaSoftwareException();

    const software = await this.equipoRepository.findSoftwareClienteById(
      dto.id_software,
    );
    if (!software) throw new SoftwareNotFoundException();
    if (
      software.id_cliente !== null &&
      software.id_cliente !== equipo.id_cliente
    ) {
      throw new SoftwareNoPerteneceAClienteException();
    }

    await this.equipoRepository.asignarSoftwareStock(idEquipo, {
      idSoftware: dto.id_software,
      licenciaEspecifica: dto.licencia_especifica,
      observaciones: dto.observaciones,
      idTecnico,
    });
  }
}
