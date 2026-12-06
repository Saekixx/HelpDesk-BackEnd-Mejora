import { Inject, Injectable } from '@nestjs/common';
import {
  EQUIPO_REPOSITORY,
  EquipoRepositoryPort,
} from '@/equipos/domain/ports/equipo.repository.port';
import { RegistrarAsignarSoftwareDto } from '@/equipos/domain/dto/registrar-asignar-software.dto';
import {
  EquipoInactivoParaSoftwareException,
  EquipoNotFoundException,
} from '@/equipos/domain/exceptions/equipo.exceptions';
import { EncryptMasterKeyUtil } from '@/common/utils/encrypt-master-key.util';

@Injectable()
export class RegistrarYAsignarSoftwareUseCase {
  private readonly encryptUtil = new EncryptMasterKeyUtil();

  constructor(
    @Inject(EQUIPO_REPOSITORY)
    private readonly equipoRepository: EquipoRepositoryPort,
  ) {}

  /**
   * Registra un software nuevo (licencia individual) y lo asigna al equipo.
   *
   * Reglas de este caso de uso: el equipo debe existir y estar activo; la
   * contraseña de la licencia, si se informa, se cifra aquí antes de llegar al
   * repositorio (nunca se persiste en texto plano); las fechas ISO 8601 se
   * convierten a Date. La unicidad de la licencia específica y la creación
   * atómica del software y su asignación las resuelve el repositorio.
   *
   * Errores de dominio: 404 si el equipo no existe, y 409 si el equipo está
   * desactivado o la licencia específica ya está asignada.
   */
  async execute(
    idEquipo: number,
    dto: RegistrarAsignarSoftwareDto,
    idTecnico?: number,
  ): Promise<void> {
    const equipo = await this.equipoRepository.findById(idEquipo);
    if (!equipo) throw new EquipoNotFoundException();
    if (!equipo.is_active) throw new EquipoInactivoParaSoftwareException();

    await this.equipoRepository.registrarYAsignarSoftware(idEquipo, {
      nombreSoftware: dto.nombre_software,
      proveedor: dto.proveedor,
      licenciaEspecifica: dto.licencia_especifica,
      correoAsociado: dto.correo_asociado,
      passwordEnc: dto.password_enc
        ? this.encryptUtil.encryptMasterKey(dto.password_enc)
        : undefined,
      urlFactura: dto.url_factura,
      fechaInstalacion: new Date(dto.fecha_instalacion),
      fechaVencimiento: dto.fecha_vencimiento
        ? new Date(dto.fecha_vencimiento)
        : undefined,
      observaciones: dto.observaciones,
      idTecnico,
    });
  }
}
