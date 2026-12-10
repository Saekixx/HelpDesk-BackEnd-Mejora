import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CompletarCitaDto {
  @ApiProperty({
    description:
      'Observaciones obligatorias del diagnóstico físico y trabajo realizado',
    example: 'Se reemplazó fuente de poder y se verificó encendido estable.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  observaciones: string;

  @ApiPropertyOptional({
    description: 'Hora real de finalización de la visita (opcional)',
    example: '2026-12-10T11:15:00.000Z',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  hora_fin?: Date;
}