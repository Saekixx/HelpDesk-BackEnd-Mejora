// src/dashboard/infrastructure/dtos/get-cliente-trabajador-tickets-recientes-query.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  CLIENTE_TRABAJADOR_FILTER_DEFAULTS,
  CLIENTE_TRABAJADOR_FILTER_MAX,
  ClienteTrabajadorFilterCriteria,
} from '@/dashboard/domain/criteria/cliente-trabajador-filter.criteria';

export class GetClienteTrabajadorTicketsRecientesQueryDto implements Partial<
  Pick<ClienteTrabajadorFilterCriteria, 'limit'>
> {
  @ApiPropertyOptional({
    description: 'Cantidad máxima de tickets recientes a devolver',
    default: CLIENTE_TRABAJADOR_FILTER_DEFAULTS.limit,
    example: CLIENTE_TRABAJADOR_FILTER_DEFAULTS.limit,
    minimum: 1,
    maximum: CLIENTE_TRABAJADOR_FILTER_MAX.limit,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit debe ser un número entero' })
  @Min(1, { message: 'limit debe ser como mínimo 1' })
  @Max(CLIENTE_TRABAJADOR_FILTER_MAX.limit, {
    message: `limit debe ser como máximo ${CLIENTE_TRABAJADOR_FILTER_MAX.limit}`,
  })
  limit?: number = CLIENTE_TRABAJADOR_FILTER_DEFAULTS.limit;
}
