// src/dashboard/infrastructure/dtos/soporte-insitu-flujo-semanal-response.dto.ts
//
// Forma exacta que recibe el front en `data` del flujo-citas: totales de la ventana
// más la serie diaria que pinta el gráfico (días sin actividad vienen en 0).
import { ApiProperty } from '@nestjs/swagger';

export class SoporteInsituFlujoDiaResponseDto {
  @ApiProperty({
    description: 'Fecha del día (YYYY-MM-DD)',
    example: '2026-12-11',
  })
  fecha: string;

  @ApiProperty({
    description: 'Abreviatura del día de la semana',
    example: 'Vie',
  })
  dia: string;

  @ApiProperty({
    description:
      'Citas asignadas al técnico ese día (según fecha de creación de la cita)',
    example: 2,
  })
  asignadas: number;

  @ApiProperty({
    description: 'Citas del técnico completadas ese día',
    example: 1,
  })
  completadas: number;
}

export class SoporteInsituFlujoSemanalResponseDto {
  @ApiProperty({
    description: 'Total de citas asignadas en la ventana de días',
    example: 9,
  })
  asignadasSemana: number;

  @ApiProperty({
    description: 'Total de citas completadas en la ventana de días',
    example: 7,
  })
  completadasSemana: number;

  @ApiProperty({
    description:
      'Detalle diario (del día más antiguo al de hoy), un elemento por día de la ventana',
    type: [SoporteInsituFlujoDiaResponseDto],
  })
  dias: SoporteInsituFlujoDiaResponseDto[];
}
