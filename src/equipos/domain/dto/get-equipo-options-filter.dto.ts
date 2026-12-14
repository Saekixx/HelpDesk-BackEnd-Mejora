// src/equipos/domain/dto/get-equipo-options-filter.dto.ts
import { EstadoEquipo } from '../enums/estado-equipo.enum';

export interface GetEquipoOptionsFilterDto {
  id_cliente?: number;
  id_sucursal?: number;
  id_area?: number;
  id_trabajador?: number;
  estado?: EstadoEquipo;
  search?: string;
}