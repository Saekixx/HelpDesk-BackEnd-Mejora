// src/equipos/domain/dto/get-equipos-filter.dto.ts
import { AsignacionEquipo } from '../enums/asignacion-equipo.enum';
import { EstadoEquipo } from '../enums/estado-equipo.enum';

export interface GetEquiposFilterDto {
  id_cliente?: number;
  id_sucursal?: number;
  id_area?: number;
  id_trabajador?: number;
  search?: string;
  estado?: EstadoEquipo;
  asignacion?: AsignacionEquipo;
  page?: number;
  limit?: number;
}