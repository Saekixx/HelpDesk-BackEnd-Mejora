// src/dashboard/infrastructure/dtos/get-soporte-insitu-flujo-citas-query.dto.ts
//
// Querystring del bloque flujo-citas: valida la ventana `days` que manda el front
// antes de llegar al caso de uso (fuera de 1-31 -> 400 por el ValidationPipe global).
// El default/máximo se comparten con el remoto desde soporte-remoto-filter.criteria.
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  SOPORTE_REMOTO_FILTER_DEFAULTS,
  SOPORTE_REMOTO_FILTER_MAX,
  SoporteRemotoFilterCriteria,
} from '@/dashboard/domain/criteria/soporte-remoto-filter.criteria';

export class GetSoporteInsituFlujoCitasQueryDto implements Partial<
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
