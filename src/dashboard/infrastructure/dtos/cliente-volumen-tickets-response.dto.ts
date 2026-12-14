// src/dashboard/infrastructure/dtos/cliente-volumen-tickets-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class ClienteVolumenDiaResponseDto {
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
    description: 'Tickets creados por el trabajador ese día',
    example: 2,
  })
  creados: number;
}

export class ClienteVolumenTicketsResponseDto {
  @ApiProperty({
    description: 'Tickets registrados desde el día 1 del mes en curso',
    example: 6,
  })
  registradosMes: number;

  @ApiProperty({
    description:
      'Tickets aún abiertos en soporte remoto (mismo criterio que `enAtencion`)',
    example: 3,
  })
  enAtencionActiva: number;

  @ApiProperty({
    description: 'Total de tickets cerrados del trabajador',
    example: 14,
  })
  cerradosTotal: number;

  @ApiProperty({
    description:
      'Tickets creados por día (del más antiguo al de hoy), un elemento por día de la ventana',
    type: [ClienteVolumenDiaResponseDto],
  })
  dias: ClienteVolumenDiaResponseDto[];
}
