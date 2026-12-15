// src/dashboard/infrastructure/dtos/get-soporte-insitu-cola-trabajo-query.dto.ts
//
// Querystring del bloque cola-trabajo: valida lo que manda el front antes de que
// llegue al caso de uso (fuera de rango -> 400 por el ValidationPipe global).
// El default/máximo se comparten con el remoto desde soporte-remoto-filter.criteria.
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  SOPORTE_REMOTO_FILTER_DEFAULTS,
  SOPORTE_REMOTO_FILTER_MAX,
  SoporteRemotoFilterCriteria,
} from '@/dashboard/domain/criteria/soporte-remoto-filter.criteria';

export class GetSoporteInsituColaTrabajoQueryDto implements Partial<
  Pick<SoporteRemotoFilterCriteria, 'queueLimit'>
> {
  @ApiPropertyOptional({
    description: 'Cantidad máxima de citas a devolver en la cola de trabajo',
    default: SOPORTE_REMOTO_FILTER_DEFAULTS.queueLimit,
    example: SOPORTE_REMOTO_FILTER_DEFAULTS.queueLimit,
    minimum: 1,
    maximum: SOPORTE_REMOTO_FILTER_MAX.queueLimit,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'queueLimit debe ser un número entero' })
  @Min(1, { message: 'queueLimit debe ser como mínimo 1' })
  @Max(SOPORTE_REMOTO_FILTER_MAX.queueLimit, {
    message: `queueLimit debe ser como máximo ${SOPORTE_REMOTO_FILTER_MAX.queueLimit}`,
  })
  queueLimit?: number = SOPORTE_REMOTO_FILTER_DEFAULTS.queueLimit;
}
