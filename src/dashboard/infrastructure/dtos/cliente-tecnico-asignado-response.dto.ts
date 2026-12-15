// src/dashboard/infrastructure/dtos/cliente-tecnico-asignado-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import {
  SOPORTE_CITA_ESTADOS,
  SOPORTE_TICKET_ESTADOS,
  SoporteCitaEstado,
  SoporteTicketEstado,
} from '@/dashboard/domain/entities/soporte-remoto-dashboard.entity';

export class ClienteCitaActivaResponseDto {
  @ApiProperty({ description: 'ID de la cita In Situ', example: 45 })
  idCita: number;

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

  @ApiProperty({
    description: 'Estado actual de la cita',
    enum: SOPORTE_CITA_ESTADOS,
    example: 'Pendiente',
  })
  estadoCita: SoporteCitaEstado;

  @ApiProperty({
    description: 'Nombre completo del técnico In Situ',
    example: 'Ana Ruiz',
  })
  tecnicoInSituNombre: string;

  @ApiProperty({
    description: 'Sucursal donde se realizará la visita',
    example: 'Sede Miraflores',
  })
  sucursalNombre: string;

  @ApiProperty({
    description: 'Observaciones de la cita; null si no hay',
    type: String,
    nullable: true,
    example: 'Llevar cable de red de repuesto',
  })
  observaciones: string | null;
}

export class ClienteTecnicoAsignadoResponseDto {
  @ApiProperty({
    description: 'ID del usuario del técnico remoto asignado',
    example: 3,
  })
  idUsuario: number;

  @ApiProperty({
    description: 'Nombre completo del técnico remoto',
    example: 'Eva Gil',
  })
  nombreCompleto: string;

  @ApiProperty({
    description: 'Correo del técnico remoto',
    type: String,
    nullable: true,
    example: 'eva.gil@helpdesk.com',
  })
  correo: string | null;

  @ApiProperty({
    description: 'Teléfono del técnico remoto',
    type: String,
    nullable: true,
    example: '987654321',
  })
  telefono: string | null;

  @ApiProperty({ description: 'PIN del ticket atendido', example: 'A7K2M9' })
  ticketPin: string;

  @ApiProperty({
    description: 'Asunto del ticket atendido',
    example: 'La laptop no enciende',
  })
  ticketAsunto: string;

  @ApiProperty({
    description: 'Estado del ticket atendido',
    enum: SOPORTE_TICKET_ESTADOS,
    example: 'Derivado_InSitu',
  })
  ticketEstado: SoporteTicketEstado;

  @ApiProperty({
    description:
      'Cita In Situ vigente (la más próxima) del ticket; null si no hay',
    type: ClienteCitaActivaResponseDto,
    nullable: true,
  })
  citaActiva: ClienteCitaActivaResponseDto | null;
}
