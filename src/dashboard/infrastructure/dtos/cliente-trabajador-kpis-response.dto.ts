// src/dashboard/infrastructure/dtos/cliente-trabajador-kpis-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class ClienteTrabajadorKpisResponseDto {
  @ApiProperty({
    description: 'Tickets del trabajador aún sin técnico asignado (Pendiente)',
    example: 1,
  })
  pendientesAsignacion: number;

  @ApiProperty({
    description:
      'Tickets en manos de soporte remoto (Asignado, En_Progreso, Reabierto o En_Espera_Repuesto)',
    example: 3,
  })
  enAtencion: number;

  @ApiProperty({
    description:
      'Tickets derivados a In Situ, a la espera de la visita técnica (Derivado_InSitu)',
    example: 1,
  })
  visitaTecnicaEnEspera: number;

  @ApiProperty({
    description: 'Total de tickets cerrados del trabajador',
    example: 14,
  })
  cerradosTotal: number;

  @ApiProperty({
    description: 'Tickets cerrados desde el lunes de la semana en curso',
    example: 2,
  })
  cerradosEstaSemana: number;

  @ApiProperty({
    description: 'Nombre completo del trabajador',
    example: 'Luis Paz',
  })
  nombreCompleto: string;

  @ApiProperty({
    description: 'Nombre de la empresa del trabajador',
    type: String,
    nullable: true,
    example: 'Corporación ACME S.A.C.',
  })
  empresaNombre: string | null;

  @ApiProperty({
    description: 'Nombre de la sucursal del trabajador',
    type: String,
    nullable: true,
    example: 'Sede Miraflores',
  })
  sucursalNombre: string | null;

  @ApiProperty({
    description: 'Nombre del área del trabajador',
    type: String,
    nullable: true,
    example: 'Contabilidad',
  })
  areaNombre: string | null;
}
