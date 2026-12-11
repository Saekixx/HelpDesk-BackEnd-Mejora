// src/dashboard/infrastructure/dtos/soporte-flujo-semanal-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class SoporteFlujoDiaResponseDto {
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
      'Tickets asignados al técnico ese día (según fecha de creación)',
    example: 5,
  })
  asignados: number;

  @ApiProperty({
    description: 'Tickets del técnico cerrados ese día',
    example: 3,
  })
  cerrados: number;
}

export class SoporteFlujoSemanalResponseDto {
  @ApiProperty({
    description: 'Total de tickets asignados en la ventana de días',
    example: 21,
  })
  asignadosSemana: number;

  @ApiProperty({
    description: 'Total de tickets cerrados en la ventana de días',
    example: 15,
  })
  cerradosSemana: number;

  @ApiProperty({
    description:
      'Tickets del técnico derivados a In Situ dentro de la ventana de días',
    example: 4,
  })
  derivadosInSituTotal: number;

  @ApiProperty({
    description:
      'Detalle diario (del día más antiguo al de hoy), un elemento por día de la ventana',
    type: [SoporteFlujoDiaResponseDto],
  })
  dias: SoporteFlujoDiaResponseDto[];
}
