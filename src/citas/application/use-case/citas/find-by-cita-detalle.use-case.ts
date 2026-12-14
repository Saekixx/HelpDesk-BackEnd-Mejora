import { CitaSoporteDetalleCriteria } from '@/citas/domain/criteria/cita-soporte-detalle.criteria';
import {
  CITA_SOPORTE_REPOSITORY,
  CitaSoporteRepositoryPort,
} from '@/citas/domain/port/cita-soporte.repository.port';
import { RolEnum } from '@/auth/domain/enums/rol.enum';
import { ForbiddenException, Inject, Injectable } from '@nestjs/common';

export interface CitaDetalleSolicitante {
  sub?: number;
  role: string;
}

@Injectable()
export class FindByCitaDetalleUseCase {
  constructor(
    @Inject(CITA_SOPORTE_REPOSITORY)
    private readonly citaRepository: CitaSoporteRepositoryPort,
  ) {}

  async execute(
    idCita: number,
    solicitante?: CitaDetalleSolicitante,
  ): Promise<CitaSoporteDetalleCriteria | string> {
    const citaDetalle = await this.citaRepository.findDetailById(idCita);

    if (!citaDetalle) {
      return 'Cita no encontrada';
    }

    if (solicitante?.role === RolEnum.CLIENTE_TRABAJADOR) {
      const idTrabajador = Number(solicitante.sub);
      const detalleConTicket = citaDetalle as CitaSoporteDetalleCriteria & {
        id_trabajador?: number | null;
        trabajador?: { id_trabajador?: number; id_usuario?: number } | null;
        tickets?: {
          id_trabajador?: number | null;
          usuarios_tickets_id_trabajadorTousuarios?: {
            id_usuario?: number;
          } | null;
        } | null;
      };

      const ownerId =
        detalleConTicket.tickets?.id_trabajador ??
        detalleConTicket.tickets?.usuarios_tickets_id_trabajadorTousuarios
          ?.id_usuario ??
        detalleConTicket.trabajador?.id_trabajador ??
        detalleConTicket.trabajador?.id_usuario ??
        detalleConTicket.id_trabajador;

      if (!ownerId || Number(ownerId) !== idTrabajador) {
        throw new ForbiddenException(
          'No tienes permiso para consultar el detalle de esta cita',
        );
      }
    }

    return citaDetalle;
  }
}