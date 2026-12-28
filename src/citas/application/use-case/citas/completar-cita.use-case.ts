import { CITA_SOPORTE_REPOSITORY, CitaSoporteRepositoryPort } from '@/citas/domain/port/cita-soporte.repository.port';
import { TICKET_REPOSITORY, TicketRepositoryPort } from '@/tickets/domain/ports/ticket.repository.port';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

export interface CompletarCitaInput {
  idCita: number;
  observaciones: string;
  horaFin?: Date;
  idUsuario?: number;
}

@Injectable()
export class CompletarCitaUseCase {
  constructor(
    @Inject(CITA_SOPORTE_REPOSITORY)
    private readonly citaRepository: CitaSoporteRepositoryPort,
    @Inject(TICKET_REPOSITORY)
    private readonly ticketRepository: TicketRepositoryPort,
    // TODO: Inyectar repositorio/servicio de auditoría cuando esté listo
  ) {}

  async execute(input: CompletarCitaInput) {
    const cita = await this.citaRepository.findById(input.idCita);
    if (!cita) {
      throw new NotFoundException(
        `Cita con ID ${input.idCita} no encontrada.`,
      );
    }

    const ticket = await this.ticketRepository.findById(cita.id_ticket);
    if (!ticket) {
      throw new NotFoundException(
        `Ticket con ID ${cita.id_ticket} no encontrado.`,
      );
    }

    const estadoAnterior = cita.estado;
    cita.completar(input.observaciones, input.horaFin);
    ticket.cerrar(input.observaciones);

    const updated = await this.citaRepository.save(cita);
    await this.ticketRepository.save(ticket); // Guardamos el ticket actualizado después de cerrar la cita

    // TODO: Registrar evento en auditoria_eventos cuando el módulo de auditoría esté listo
    // id_ticket: updated.id_ticket, id_cita: updated.id_cita, id_usuario: input.idUsuario
    // tipo_evento: 'CITA_COMPLETADA', payload: { estadoAnterior, estadoNuevo: updated.estado, observaciones: input.observaciones, hora_fin: updated.hora_fin }

    return updated;
  }
}