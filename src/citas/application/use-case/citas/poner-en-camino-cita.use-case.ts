import { CITA_SOPORTE_REPOSITORY, CitaSoporteRepositoryPort } from '@/citas/domain/port/cita-soporte.repository.port';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class PonerEnCaminoCitaUseCase {
  constructor(
    @Inject(CITA_SOPORTE_REPOSITORY)
    private readonly citaRepository: CitaSoporteRepositoryPort,
    // TODO: Inyectar repositorio/servicio de auditoría cuando esté listo
  ) {}

  async execute(idCita: number, idUsuario?: number, observaciones?: string) {
    const cita = await this.citaRepository.findById(idCita);
    if (!cita) {
      throw new NotFoundException(`Cita con ID ${idCita} no encontrada.`);
    }

    const estadoAnterior = cita.estado;
    cita.ponerEnCamino();
    if (observaciones) {
      cita.setObservaciones(observaciones);
    }

    const updated = await this.citaRepository.save(cita);

    // TODO: Registrar evento en auditoria_eventos cuando el módulo de auditoría esté listo
    // id_ticket: updated.id_ticket, id_cita: updated.id_cita, id_usuario: idUsuario
    // tipo_evento: 'CITA_EN_CAMINO', payload: { estadoAnterior, estadoNuevo: updated.estado, observaciones }

    return updated;
  }
}