// src/dashboard/infrastructure/dtos/soporte-remoto-kpis-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class SoporteRemotoKpisResponseDto {
  @ApiProperty({
    description:
      'Tickets asignados al técnico que siguen en sus manos (Asignado, En_Progreso, Reabierto o En_Espera_Repuesto)',
    example: 12,
  })
  ticketsAbiertos: number;

  @ApiProperty({
    description:
      'Tickets del técnico en espera de repuesto (En_Espera_Repuesto)',
    example: 3,
  })
  enEspera: number;

  @ApiProperty({
    description:
      'Tickets del técnico derivados a In Situ desde el lunes de la semana en curso',
    example: 4,
  })
  derivadosEstaSemana: number;
}
