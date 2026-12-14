// src/dashboard/infrastructure/dtos/get-cliente-trabajador-volumen-tickets-query.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  CLIENTE_TRABAJADOR_FILTER_DEFAULTS,
  CLIENTE_TRABAJADOR_FILTER_MAX,
  ClienteTrabajadorFilterCriteria,
} from '@/dashboard/domain/criteria/cliente-trabajador-filter.criteria';

export class GetClienteTrabajadorVolumenTicketsQueryDto implements Partial<
  Pick<ClienteTrabajadorFilterCriteria, 'days'>
> {
  @ApiPropertyOptional({
    description:
      'Ventana de días (incluyendo hoy) de la serie de tickets creados',
    default: CLIENTE_TRABAJADOR_FILTER_DEFAULTS.days,
    example: CLIENTE_TRABAJADOR_FILTER_DEFAULTS.days,
    minimum: 1,
    maximum: CLIENTE_TRABAJADOR_FILTER_MAX.days,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'days debe ser un número entero' })
  @Min(1, { message: 'days debe ser como mínimo 1' })
  @Max(CLIENTE_TRABAJADOR_FILTER_MAX.days, {
    message: `days debe ser como máximo ${CLIENTE_TRABAJADOR_FILTER_MAX.days}`,
  })
  days?: number = CLIENTE_TRABAJADOR_FILTER_DEFAULTS.days;
}
