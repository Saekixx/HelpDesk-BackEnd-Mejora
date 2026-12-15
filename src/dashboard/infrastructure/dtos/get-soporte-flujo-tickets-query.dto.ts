// src/dashboard/infrastructure/dtos/get-soporte-flujo-tickets-query.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  SOPORTE_REMOTO_FILTER_DEFAULTS,
  SOPORTE_REMOTO_FILTER_MAX,
  SoporteRemotoFilterCriteria,
} from '@/dashboard/domain/criteria/soporte-remoto-filter.criteria';

export class GetSoporteFlujoTicketsQueryDto implements Partial<
  Pick<SoporteRemotoFilterCriteria, 'days'>
> {
  @ApiPropertyOptional({
    description:
      'Ventana de días (incluyendo hoy) sobre la que se calcula el flujo',
    default: SOPORTE_REMOTO_FILTER_DEFAULTS.days,
    example: SOPORTE_REMOTO_FILTER_DEFAULTS.days,
    minimum: 1,
    maximum: SOPORTE_REMOTO_FILTER_MAX.days,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'days debe ser un número entero' })
  @Min(1, { message: 'days debe ser como mínimo 1' })
  @Max(SOPORTE_REMOTO_FILTER_MAX.days, {
    message: `days debe ser como máximo ${SOPORTE_REMOTO_FILTER_MAX.days}`,
  })
  days?: number = SOPORTE_REMOTO_FILTER_DEFAULTS.days;
}
