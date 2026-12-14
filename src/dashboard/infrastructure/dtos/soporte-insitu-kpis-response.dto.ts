// src/dashboard/infrastructure/dtos/soporte-insitu-kpis-response.dto.ts
//
// Forma exacta que recibe el front en `data` del bloque kpis (espejo de la entidad
// SoporteInsituKpis): solo documenta Swagger, el controlador devuelve la entidad tal cual.
import { ApiProperty } from '@nestjs/swagger';

export class SoporteInsituKpisResponseDto {
  @ApiProperty({
    description:
      'Citas vigentes (Pendiente, En_Camino o Reprogramada) programadas para hoy',
    example: 3,
  })
  citasHoy: number;

  @ApiProperty({
    description: 'Citas que el técnico tiene actualmente en curso (En_Camino)',
    example: 1,
  })
  enCamino: number;

  @ApiProperty({
    description:
      'Citas completadas por el técnico desde el lunes de la semana en curso',
    example: 5,
  })
  completadasEstaSemana: number;
}
