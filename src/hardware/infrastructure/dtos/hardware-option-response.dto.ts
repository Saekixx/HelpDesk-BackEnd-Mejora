import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EstadoHardware } from '@/hardware/domain/enums/estado-hardware.enum';
import { TipoComponente } from '@/hardware/domain/enums/tipo-componente.enum';

/** Item del listado simplificado de hardware (GET /hardware/options). */
export class HardwareOptionResponseDto {
  @ApiProperty({
    description: 'ID único del hardware',
    type: Number,
    example: 1,
  })
  id_hardware: number;

  @ApiProperty({
    description: 'Número de serie del componente',
    type: String,
    example: 'WD-500GB-998',
  })
  numero_serie: string;

  @ApiProperty({
    description: 'Marca y modelo del componente',
    type: String,
    example: 'Western Digital NVMe 500GB',
  })
  marca_modelo: string;

  @ApiProperty({
    description: 'Clave del enum del tipo de componente',
    enum: TipoComponente,
    example: TipoComponente.ALMACENAMIENTO_SSD,
  })
  tipo_componente: TipoComponente;

  @ApiProperty({
    description: 'Clave del enum del estado del hardware',
    enum: EstadoHardware,
    example: EstadoHardware.EN_MANTENIMIENTO,
  })
  estado: EstadoHardware;

  @ApiPropertyOptional({
    description: 'ID del equipo donde se encuentra instalado actualmente',
    type: Number,
    nullable: true,
    example: 1,
  })
  id_equipo_actual?: number | null;
}