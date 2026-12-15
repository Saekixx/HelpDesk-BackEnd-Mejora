// src/dashboard/infrastructure/dtos/soporte-derivacion-insitu-response.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  SOPORTE_CITA_ESTADOS,
  SOPORTE_TICKET_ESTADOS,
  SoporteCitaEstado,
  SoporteTicketEstado,
} from '@/dashboard/domain/entities/soporte-remoto-dashboard.entity';

// Ítem de derivaciones In Situ vigentes de los tickets del técnico remoto
export class SoporteDerivacionInSituResponseDto {
  @ApiProperty({ description: 'ID de la cita In Situ', example: 45 })
  idCita: number;

  @ApiProperty({ description: 'ID del ticket derivado', example: 128 })
  idTicket: number;

  @ApiProperty({
    description: 'PIN del ticket (6 caracteres)',
    example: 'A7K2M9',
  })
  pin: string;

  @ApiProperty({
    description: 'Asunto del ticket',
    example: 'Falla de red en el área de contabilidad',
  })
  asunto: string;

  @ApiProperty({
    description: 'Nombre de la sucursal donde se realizará la visita',
    example: 'Sede Miraflores',
  })
  sucursalNombre: string;

  @ApiProperty({
    description: 'Estado actual del ticket',
    enum: SOPORTE_TICKET_ESTADOS,
    example: 'Derivado_InSitu',
  })
  estadoTicket: SoporteTicketEstado;

  @ApiProperty({
    description: 'Estado actual de la cita In Situ',
    enum: SOPORTE_CITA_ESTADOS,
    example: 'Pendiente',
  })
  estadoCita: SoporteCitaEstado;

  @ApiProperty({
    description: 'Nombre completo del técnico In Situ asignado',
    example: 'Ana Ruiz',
  })
  tecnicoInSituNombre: string;

  @ApiProperty({
    description: 'Fecha programada de la visita (YYYY-MM-DD)',
    example: '2026-12-14',
  })
  fechaProgramada: string;

  @ApiProperty({
    description: 'Franja horaria de la visita (HH:mm - HH:mm)',
    example: '08:00 - 10:00',
  })
  franjaHoraria: string;

  @ApiPropertyOptional({
    description: 'Observaciones de la cita. Se omite si no hay.',
    example: 'Llevar cable de red de repuesto',
  })
  observaciones?: string;
}
