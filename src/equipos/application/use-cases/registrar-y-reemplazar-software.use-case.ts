import { Inject, Injectable } from '@nestjs/common';
import {
  EQUIPO_REPOSITORY,
  EquipoRepositoryPort,
} from '@/equipos/domain/ports/equipo.repository.port';
import { RegistrarReemplazarSoftwareDto } from '@/equipos/domain/dto/registrar-reemplazar-software.dto';
import {
  EquipoInactivoParaSoftwareException,
  EquipoNotFoundException,
  SoftwareAsignadoSalienteNotFoundException,
  SoftwareSalienteNoPerteneceEquipoException,
} from '@/equipos/domain/exceptions/equipo.exceptions';
import { EncryptMasterKeyUtil } from '@/common/utils/encrypt-master-key.util';

@Injectable()
export class RegistrarYReemplazarSoftwareUseCase {
  private readonly encryptUtil = new EncryptMasterKeyUtil();

  constructor(
    @Inject(EQUIPO_REPOSITORY)
    private readonly equipoRepository: EquipoRepositoryPort,
  ) {}

  /**
   * Reemplaza una licencia instalada en el equipo por un software nuevo
   * (licencia individual) que se registra en el mismo acto.
   *
   * Reglas de este caso de uso: el equipo debe existir y estar activo; la
   * licencia saliente debe existir, seguir activa y estar instalada en este
   * equipo; la contraseña de la licencia, si se informa, se cifra aquí antes
   * de llegar al repositorio (nunca se persiste en texto plano); las fechas
   * ISO 8601 se convierten a Date. La unicidad de la licencia específica y la
   * transacción que retira la saliente y crea el software nuevo con su
   * asignación las resuelve el repositorio: si algo falla no queda ni el
   * software nuevo ni cambios en la licencia saliente.
   *
   * Errores de dominio: 404 si el equipo o la licencia saliente (o ya no está
   * activa) no existen, 400 si la saliente es de otro equipo, y 409 si el
   * equipo está desactivado o la licencia específica ya está asignada.
   */
  async execute(
    idEquipo: number,
    idSoftwareEquiposSaliente: number,
    dto: RegistrarReemplazarSoftwareDto,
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

    await this.equipoRepository.registrarYReemplazarSoftware(
      idEquipo,
      idSoftwareEquiposSaliente,
      {
        nombreSoftware: dto.nombre_software,
        categoria: dto.categoria,
        tipoLicencia: dto.tipo_licencia,
        proveedor: dto.proveedor,
        licenciaEspecifica: dto.licencia_especifica,
        correoAsociado: dto.correo_asociado,
        passwordEnc: dto.password_enc
          ? this.encryptUtil.encryptMasterKey(dto.password_enc)
          : undefined,
        fechaInstalacion: new Date(dto.fecha_instalacion),
        fechaVencimiento: dto.fecha_vencimiento
          ? new Date(dto.fecha_vencimiento)
          : undefined,
        motivoCambio: dto.motivo_cambio,
        idTecnico,
      },
    );
  }
}
