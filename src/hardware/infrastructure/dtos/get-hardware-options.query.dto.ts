import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { EstadoHardware } from '@/hardware/domain/enums/estado-hardware.enum';
import { TipoComponente } from '@/hardware/domain/enums/tipo-componente.enum';

/**
 * Criterios de filtrado del listado simplificado de hardware para selectores
 * y autocompletados (GET /hardware/options).
 */
export class GetHardwareOptionsQueryDto {
  @ApiPropertyOptional({
    description: 'Texto de búsqueda para filtrar hardware por nombre o descripción',
    type: String,
    example: 'disco',
  })
  @IsOptional()
  @Type(() => String)
  search?: string;

  @ApiPropertyOptional({
    description:
      'Estado del hardware a filtrar (por defecto EN_MANTENIMIENTO si no se especifica)',
    enum: EstadoHardware,
    example: EstadoHardware.EN_MANTENIMIENTO,
  })
  @IsOptional()
  @IsEnum(EstadoHardware)
  estado?: EstadoHardware;

  @ApiPropertyOptional({
    description: 'Tipo de componente de hardware',
    enum: TipoComponente,
    example: TipoComponente.MEMORIA_RAM,
  })
  @IsOptional()
  @IsEnum(TipoComponente)
  tipo_componente?: TipoComponente;

  @ApiPropertyOptional({
    description: 'ID del equipo al que está asignado actualmente el hardware',
    type: Number,
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  id_equipo_actual?: number;
}