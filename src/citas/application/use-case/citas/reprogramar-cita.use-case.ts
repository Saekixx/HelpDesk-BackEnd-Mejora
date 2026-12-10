import { CITA_SOPORTE_REPOSITORY, CitaSoporteRepositoryPort } from '@/citas/domain/port/cita-soporte.repository.port';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

export interface ReprogramarCitaInput {
  idCita: number;
  fechaProgramada: Date;
  horaInicio: Date;
  horaFin?: Date | null;
  motivo: string;
  idUsuario?: number;
}

@Injectable()
export class ReprogramarCitaUseCase {
  constructor(
    @Inject(CITA_SOPORTE_REPOSITORY)
    private readonly citaRepository: CitaSoporteRepositoryPort,
    // TODO: Inyectar repositorio/servicio de auditoría cuando esté listo
  ) {}

  async execute(input: ReprogramarCitaInput) {
    const cita = await this.citaRepository.findById(input.idCita);
    if (!cita) {
      throw new NotFoundException(
        `Cita con ID ${input.idCita} no encontrada.`,
      );
    }

    const programacionAnterior = {
      estado: cita.estado,
      fecha_programada: cita.fecha_programada,
      hora_inicio: cita.hora_inicio,
      hora_fin: cita.hora_fin,
    };

    cita.reprogramar(
      input.fechaProgramada,
      input.horaInicio,
      input.horaFin,
      input.motivo,
    );

    const updated = await this.citaRepository.save(cita);

    // TODO: Registrar evento en auditoria_eventos cuando el módulo de auditoría esté listo
    // id_ticket: updated.id_ticket, id_cita: updated.id_cita, id_usuario: input.idUsuario
    // tipo_evento: 'CITA_REPROGRAMADA', payload: { anterior: programacionAnterior, nueva: { fecha_programada: updated.fecha_programada, hora_inicio: updated.hora_inicio, hora_fin: updated.hora_fin }, motivo: input.motivo }

    return updated;
  }
}