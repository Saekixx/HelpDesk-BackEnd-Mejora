import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, Min } from 'class-validator';

/** Request para obtener opciones de software disponibles por sucursal. */
export class GetSoftwareOptionsQueryDto {
  @ApiProperty({
    description: 'ID de la sucursal para consultar el software disponible',
    type: Number,
    example: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  id_sucursal: number;

  @ApiPropertyOptional({
    description:
      'Si es true (por defecto), filtra solo software que no haya superado su límite de equipos',
    type: Boolean,
    default: true,
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (typeof value === 'boolean') return value;
    return String(value).toLowerCase() === 'true';
  })
  @IsBoolean()
  solo_disponibles?: boolean;
}

/** Item del listado simplificado de software para selectores. */
export class SoftwareOptionResponseDto {
  @ApiProperty({
    description: 'ID único del software',
    type: Number,
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'Nombre del software',
    type: String,
    example: 'Microsoft Office 365',
  })
  nombre: string;

  @ApiPropertyOptional({
    description: 'ID de la sucursal asociada al software',
    type: Number,
    nullable: true,
    example: 1,
  })
  id_sucursal?: number | null;

  @ApiPropertyOptional({
    description: 'Cantidad de licencias actualmente utilizadas',
    type: Number,
    nullable: true,
    example: 2,
  })
  licencias_usadas?: number | null;

  @ApiPropertyOptional({
    description: 'Límite máximo de equipos permitidos por la licencia',
    type: Number,
    nullable: true,
    example: 50,
  })
  limite_equipos?: number | null;

  @ApiPropertyOptional({
    description: 'Cupos restantes disponibles antes de alcanzar el límite',
    type: Number,
    nullable: true,
    example: 48,
  })
  cupos_disponibles?: number | null;
}

export type SoftwareOptionDto = SoftwareOptionResponseDto;