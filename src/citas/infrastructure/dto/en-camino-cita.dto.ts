import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class EnCaminoCitaDto {
  @ApiPropertyOptional({
    description: 'Observación opcional al iniciar el traslado a la sucursal',
    example: 'Saliendo de base hacia la sede, tránsito moderado.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  observaciones?: string;
}