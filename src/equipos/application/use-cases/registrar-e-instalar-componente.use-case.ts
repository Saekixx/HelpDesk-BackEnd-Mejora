import { Inject, Injectable } from '@nestjs/common';
import {
  EQUIPO_REPOSITORY,
  EquipoRepositoryPort,
} from '@/equipos/domain/ports/equipo.repository.port';
import { RegistrarInstalarComponenteDto } from '@/equipos/domain/dto/registrar-instalar-componente.dto';
import {
  EquipoInactivoParaComponentesException,
  EquipoNotFoundException,
} from '@/equipos/domain/exceptions/equipo.exceptions';
import { normalizarIdTecnico } from '@/equipos/application/utils/id-tecnico.util';
import {
  parseFechaIso,
  parseFechaIsoOpcional,
} from '@/equipos/application/utils/fecha.util';

@Injectable()
export class RegistrarEInstalarComponenteUseCase {
  constructor(
    @Inject(EQUIPO_REPOSITORY)
    private readonly equipoRepository: EquipoRepositoryPort,
  ) {}

  /**
   * Registra un componente nuevo y lo deja instalado en el equipo.
   *
   * Reglas de este caso de uso: el equipo debe existir y estar activo (un
   * equipo desactivado está "Retirado"). La unicidad del número de serie y la
   * existencia del técnico las valida el repositorio dentro de la misma
   * transacción que crea el componente y su movimiento.
   *
   * Errores de dominio: 400 si una fecha no es válida, 401 si el id del
   * usuario autenticado no es un entero positivo, 404 si el equipo o el
   * técnico no existen, y 409 si el equipo está desactivado o el número de
   * serie ya está registrado.
   */
  async execute(
    idEquipo: number,
    dto: RegistrarInstalarComponenteDto,
    idTecnico?: number,
  ): Promise<void> {
    // Se validan datos de entrada antes de consultar la base de datos.
    const tecnicoId = normalizarIdTecnico(idTecnico);
    const fechaCompra = parseFechaIsoOpcional(
      dto.fecha_compra,
      'fecha de compra',
    );
    const fechaInstalacion = parseFechaIso(
      dto.fecha_instalacion,
      'fecha de instalación',
    );

    const equipo = await this.equipoRepository.findById(idEquipo);
    if (!equipo) throw new EquipoNotFoundException();
    if (!equipo.is_active) throw new EquipoInactivoParaComponentesException();

    await this.equipoRepository.registrarEInstalarComponente(idEquipo, {
      tipoComponente: dto.tipo_componente,
      marcaModelo: dto.marca_modelo,
      numeroSerie: dto.numero_serie,
      proveedor: dto.proveedor,
      fechaCompra,
      urlFactura: dto.url_factura,
      fechaInstalacion,
      observaciones: dto.observaciones,
      idTecnico: tecnicoId,
    });
  }
}
