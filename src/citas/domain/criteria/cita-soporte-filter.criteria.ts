import { CitaEstado } from '../entity/cita-soporte.entity';

export class CitaSoporteFilterCriteria {
  search?: string; // Campo de búsqueda para filtrar por nombre del técnico, cliente o id de cita
  id_cliente?: number;
  id_sucursal?: number;
  cliente_trabajador?: number; // ID del usuario trabajador/cliente en el ticket
  soporte_tecnico?: number; // ID del usuario de soporte técnico (remoto) en el ticket
  soporte_insitu?: number; // ID del técnico insitu asignado a la cita
  estado?: CitaEstado;
  fecha_programada?: Date; // Fecha programada de la cita (no es la fecha de creación)
  page?: number; // Número de página para la paginación
  limit?: number; // Cantidad de registros por página para la paginación
}