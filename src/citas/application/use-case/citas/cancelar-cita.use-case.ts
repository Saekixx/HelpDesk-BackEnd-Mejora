import { CITA_SOPORTE_REPOSITORY, CitaSoporteRepositoryPort } from '@/citas/domain/port/cita-soporte.repository.port';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

export interface CancelarCitaInput {
  idCita: number;
  motivo: string;
  idUsuario?: number;
}

@Injectable()
export class CancelarCitaUseCase {
  constructor(
    @Inject(CITA_SOPORTE_REPOSITORY)
    private readonly citaRepository: CitaSoporteRepositoryPort,
    // TODO: Inyectar repositorio/servicio de auditoría cuando esté listo
  ) {}

  async execute(input: CancelarCitaInput) {
    const cita = await this.citaRepository.findById(input.idCita);
    if (!cita) {
      throw new NotFoundException(
        `Cita con ID ${input.idCita} no encontrada.`,
      );
    }

    const estadoAnterior = cita.estado;
    cita.cancelar(input.motivo);

    const updated = await this.citaRepository.save(cita);

    // TODO: Registrar evento en auditoria_eventos cuando el módulo de auditoría esté listo
    // id_ticket: updated.id_ticket, id_cita: updated.id_cita, id_usuario: input.idUsuario
    // tipo_evento: 'CITA_CANCELADA', payload: { estadoAnterior, estadoNuevo: updated.estado, motivo: input.motivo }

    return updated;
  }
}