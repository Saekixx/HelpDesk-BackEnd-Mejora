import { Inject, Injectable } from '@nestjs/common';
import {
  EQUIPO_REPOSITORY,
  EquipoRepositoryPort,
} from '@/equipos/domain/ports/equipo.repository.port';
import { ReemplazarSoftwareStockDto } from '@/equipos/domain/dto/reemplazar-software-stock.dto';
import {
  EquipoInactivoParaSoftwareException,
  EquipoNotFoundException,
  SoftwareAsignadoSalienteNotFoundException,
  SoftwareNoPerteneceAClienteException,
  SoftwareNotFoundException,
  SoftwareSalienteNoPerteneceEquipoException,
} from '@/equipos/domain/exceptions/equipo.exceptions';

@Injectable()
export class ReemplazarSoftwareStockUseCase {
  constructor(
    @Inject(EQUIPO_REPOSITORY)
    private readonly equipoRepository: EquipoRepositoryPort,
  ) {}

  /**
   * Reemplaza una licencia instalada en el equipo por otra de un software que
   * está en stock.
   *
   * Reglas de este caso de uso: el equipo debe existir y estar activo; la
   * licencia saliente debe existir, seguir activa y estar instalada en este
   * equipo (no se puede retirar la licencia de otro equipo); y el software
   * nuevo debe pertenecer al mismo cliente del equipo (aislamiento
   * multi-tenant); un software sin cliente es compartido y se admite. Que el
   * software nuevo esté activo y con cupo, que la licencia específica no esté
   * duplicada y el retiro de la saliente lo resuelve el repositorio en una
   * sola transacción: ahí se repiten las comprobaciones de la saliente con
   * escritura condicional para que dos reemplazos simultáneos no la retiren
   * dos veces.
   *
   * Errores de dominio: 404 si el equipo, la licencia saliente (o ya no está
   * activa) o el software nuevo no existen (o no está activo), 400 si la
   * saliente es de otro equipo o el software nuevo es de otro cliente, y 409
   * si el equipo está desactivado, no quedan cupos o la licencia específica
   * ya está asignada.
   */
  async execute(
    idEquipo: number,
    idSoftwareEquiposSaliente: number,
    dto: ReemplazarSoftwareStockDto,
    idTecnico?: number,
  ): Promise<void> {
    const equipo = await this.equipoRepository.findById(idEquipo);
    if (!equipo) throw new EquipoNotFoundException();
    if (!equipo.is_active) throw new EquipoInactivoParaSoftwareException();

    const saliente = await this.equipoRepository.findSoftwareEquipoById(
      idSoftwareEquiposSaliente,
    );
    if (!saliente) throw new SoftwareAsignadoSalienteNotFoundException();
    if (saliente.id_equipo !== idEquipo) {
      throw new SoftwareSalienteNoPerteneceEquipoException();
    }
    if (!saliente.is_active)
      throw new SoftwareAsignadoSalienteNotFoundException();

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

    await this.equipoRepository.reemplazarSoftwareStock(
      idEquipo,
      idSoftwareEquiposSaliente,
      {
        idSoftware: dto.id_software,
        licenciaEspecifica: dto.licencia_especifica,
        fechaInstalacion: new Date(dto.fecha_instalacion),
        motivoCambio: dto.motivo_cambio,
        idTecnico,
      },
    );
  }
}
