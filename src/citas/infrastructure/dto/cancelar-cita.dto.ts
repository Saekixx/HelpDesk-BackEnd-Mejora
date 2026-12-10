import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CancelarCitaDto {
  @ApiProperty({
    description: 'Motivo obligatorio de la cancelación de la cita',
    example: 'El cliente solicitó suspender la visita por cierre temporal de sede.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  motivo: string;
}