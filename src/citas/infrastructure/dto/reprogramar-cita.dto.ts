import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class ReprogramarCitaDto {
  @ApiProperty({
    description: 'Nueva fecha programada para la cita (YYYY-MM-DD o ISO)',
    example: '2026-12-12',
  })
  @Type(() => Date)
  @IsDate()
  fecha_programada: Date;

  @ApiProperty({
    description: 'Nueva hora de inicio (ISO o formato fecha-hora)',
    example: '2026-12-12T10:30:00.000Z',
  })
  @Type(() => Date)
  @IsDate()
  hora_inicio: Date;

  @ApiPropertyOptional({
    description: 'Nueva hora de fin estimada (opcional)',
    nullable: true,
    example: '2026-12-12T12:00:00.000Z',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  hora_fin?: Date | null;

  @ApiProperty({
    description: 'Motivo de la reprogramación o ajuste de horario',
    example: 'Retraso de 30 minutos por atención previa extendida.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  motivo: string;
}