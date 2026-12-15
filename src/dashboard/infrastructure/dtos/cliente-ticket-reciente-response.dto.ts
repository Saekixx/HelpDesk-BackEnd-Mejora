// src/dashboard/infrastructure/dtos/cliente-ticket-reciente-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import {
  SOPORTE_TICKET_ESTADOS,
  SoporteTicketEstado,
} from '@/dashboard/domain/entities/soporte-remoto-dashboard.entity';

export class ClienteTicketRecienteResponseDto {
  @ApiProperty({ description: 'ID del ticket', example: 128 })
  idTicket: number;

  @ApiProperty({
    description: 'PIN del ticket (6 caracteres)',
    example: 'A7K2M9',
  })
  pin: string;

  @ApiProperty({
    description: 'Asunto del ticket',
    example: 'La laptop no enciende',
  })
  asunto: string;

  @ApiProperty({
    description: 'Estado actual del ticket (clave del enum de Prisma)',
    enum: SOPORTE_TICKET_ESTADOS,
    example: 'En_Progreso',
  })
  estado: SoporteTicketEstado;

  @ApiProperty({
    description:
      'Identificador del equipo (nombre/TAG, serie o EQ-<id> si no tiene)',
    example: 'LAP-0042',
  })
  equipoNombre: string;

  @ApiProperty({
    description: 'Marca/modelo del equipo (o su tipo si no tiene)',
    example: 'Dell Latitude 5420',
  })
  equipoModelo: string;

  @ApiProperty({
    description: 'Sucursal del equipo',
    example: 'Sede Miraflores',
  })
  sucursalNombre: string;

  @ApiProperty({
    description: 'Técnico remoto asignado; null mientras no haya uno',
    type: String,
    nullable: true,
    example: 'Eva Gil',
  })
  tecnicoRemotoNombre: string | null;

  @ApiProperty({
    description:
      'Técnico In Situ de la cita más reciente no cancelada; null si no hay cita',
    type: String,
    nullable: true,
    example: 'Ana Ruiz',
  })
  tecnicoInSituNombre: string | null;

  @ApiProperty({
    description: 'Fecha de creación del ticket',
    type: Date,
    nullable: true,
    example: '2026-12-10T14:32:00.000Z',
  })
  createdAt: Date | null;

  @ApiProperty({
    description: 'Fecha de última actualización del ticket',
    type: Date,
    nullable: true,
    example: '2026-12-11T09:15:00.000Z',
  })
  updatedAt: Date | null;
}
