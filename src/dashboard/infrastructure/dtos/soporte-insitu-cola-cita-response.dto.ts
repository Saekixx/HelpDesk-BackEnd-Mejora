// src/dashboard/infrastructure/dtos/soporte-insitu-cola-cita-response.dto.ts
//
// Forma exacta que recibe el front en cada ítem de `data` de la cola-trabajo:
// los campos los arma el mapper desde la cita + ticket + sucursal + equipo de Prisma.
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  SOPORTE_CITA_ESTADOS,
  SOPORTE_TICKET_ESTADOS,
  SoporteCitaEstado,
  SoporteTicketEstado,
} from '@/dashboard/domain/entities/soporte-remoto-dashboard.entity';

// Ítem de la cola de trabajo del técnico insitu: sus citas vigentes ordenadas por visita
export class SoporteInsituColaCitaResponseDto {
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
    example: 'La laptop no enciende',
  })
  asunto: string;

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
    description: 'Fecha programada de la visita (YYYY-MM-DD)',
    example: '2026-12-14',
  })
  fechaProgramada: string;

  @ApiProperty({
    description: 'Franja horaria de la visita (HH:mm - HH:mm)',
    example: '09:00 - 12:00',
  })
  franjaHoraria: string;

  @ApiProperty({
    description: 'Nombre de la sucursal donde se realizará la visita',
    example: 'Sede Miraflores',
  })
  sucursalNombre: string;

  @ApiProperty({
    description: 'Dirección de la sucursal donde se realizará la visita',
    example: 'Av. Larco 123, Miraflores',
  })
  sucursalDireccion: string;

  @ApiProperty({
    description: 'Nombre del cliente (empresa)',
    example: 'Corporación ACME S.A.C.',
  })
  clienteNombre: string;

  @ApiProperty({
    description:
      'Identificador del equipo (nombre/TAG, serie o EQ-<id> si no tiene)',
    example: 'LAP-0042',
  })
  equipoCodigo: string;

  @ApiProperty({
    description: 'Marca/modelo del equipo (o su tipo si no tiene)',
    example: 'Dell Latitude 5420',
  })
  equipoModelo: string;

  @ApiPropertyOptional({
    description: 'Observaciones de la cita. Se omite si no hay.',
    example: 'Llevar cable de red de repuesto',
  })
  observaciones?: string;
}
