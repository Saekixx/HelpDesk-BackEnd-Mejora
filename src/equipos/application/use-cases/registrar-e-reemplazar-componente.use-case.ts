import { Inject, Injectable } from '@nestjs/common';
import {
  EQUIPO_REPOSITORY,
  EquipoRepositoryPort,
} from '@/equipos/domain/ports/equipo.repository.port';
import { RegistrarReemplazarComponenteDto } from '@/equipos/domain/dto/registrar-reemplazar-componente.dto';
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
export class RegistrarEReemplazarComponenteUseCase {
  constructor(
    @Inject(EQUIPO_REPOSITORY)
    private readonly equipoRepository: EquipoRepositoryPort,
  ) {}

  /**
   * Reemplaza un componente instalado en el equipo por uno nuevo que se
   * registra en el mismo acto.
   *
   * Reglas de este caso de uso: el equipo debe existir y estar activo. Que el
   * componente actual esté instalado en este equipo, la unicidad del número
   * de serie y la existencia del técnico las valida el repositorio dentro de
   * la misma transacción que retira el componente actual y crea el nuevo.
   *
   * Errores de dominio: 400 si una fecha no es válida, 401 si el id del
   * usuario autenticado no es un entero positivo, 404 si el equipo, el
   * componente actual (o no está instalado en este equipo) o el técnico no
   * existen, y 409 si el equipo está desactivado o el número de serie ya está
   * registrado.
   */
  async execute(
    idEquipo: number,
    idHardwareActual: number,
    dto: RegistrarReemplazarComponenteDto,
    idTecnico?: number,
  ): Promise<void> {
    // Se validan datos de entrada antes de consultar la base de datos.
    const tecnicoId = normalizarIdTecnico(idTecnico);
    const fechaCompra = parseFechaIsoOpcional(
      dto.fecha_compra,
      'fecha de compra',
    );
    const fechaReemplazo = parseFechaIso(
      dto.fecha_reemplazo,
      'fecha de reemplazo',
    );

    const equipo = await this.equipoRepository.findById(idEquipo);
    if (!equipo) throw new EquipoNotFoundException();
    if (!equipo.is_active) throw new EquipoInactivoParaComponentesException();

    await this.equipoRepository.registrarEReemplazarComponente(
      idEquipo,
      idHardwareActual,
      {
        tipoComponente: dto.tipo_componente,
        marcaModelo: dto.marca_modelo,
        numeroSerie: dto.numero_serie,
        proveedor: dto.proveedor,
        fechaCompra,
        urlFactura: dto.url_factura,
        fechaReemplazo,
        observaciones: dto.observaciones,
        idTecnico: tecnicoId,
      },
    );
  }
}
