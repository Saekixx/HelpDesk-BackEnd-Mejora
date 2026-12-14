// src/dashboard/infrastructure/dtos/cliente-aviso-importante-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import {
  CLIENTE_AVISO_TIPOS,
  ClienteAvisoTipo,
} from '@/dashboard/domain/entities/cliente-trabajador-dashboard.entity';
import {
  SOPORTE_TICKET_ESTADOS,
  SoporteTicketEstado,
} from '@/dashboard/domain/entities/soporte-remoto-dashboard.entity';

export class ClienteAvisoImportanteResponseDto {
  @ApiProperty({
    description: 'Identificador estable del aviso (<tipo>-<idTicket>)',
    example: 'REABIERTO-128',
  })
  id: string;

  @ApiProperty({
    description: 'Tipo de aviso',
    enum: CLIENTE_AVISO_TIPOS,
    example: 'VISITA_PROGRAMADA',
  })
  tipo: ClienteAvisoTipo;

  @ApiProperty({
    description: 'Título corto del aviso',
    example: 'Visita técnica programada',
  })
  titulo: string;

  @ApiProperty({
    description: 'Detalle del aviso',
    example: 'Ana Ruiz visitará Sede Miraflores el 14/12/2026 (08:00 - 10:00).',
  })
  detalle: string;

  @ApiProperty({ description: 'PIN del ticket asociado', example: 'A7K2M9' })
  pinTicket: string;

  @ApiProperty({
    description: 'Asunto del ticket asociado',
    example: 'Falla de red en contabilidad',
  })
  asuntoTicket: string;

  @ApiProperty({
    description: 'Estado del ticket asociado',
    enum: SOPORTE_TICKET_ESTADOS,
    example: 'Derivado_InSitu',
  })
  estadoTicket: SoporteTicketEstado;

  @ApiProperty({
    description: 'Técnico remoto asignado al ticket; null si no hay',
    type: String,
    nullable: true,
    example: 'Eva Gil',
  })
  soporteNombre: string | null;

  @ApiProperty({
    description:
      'Fecha de la visita (YYYY-MM-DD); solo en avisos VISITA_PROGRAMADA',
    type: String,
    nullable: true,
    example: '2026-12-14',
  })
  fechaProgramada: string | null;
}
