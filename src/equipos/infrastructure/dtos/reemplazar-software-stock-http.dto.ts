import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { ReemplazarSoftwareStockDto } from '@/equipos/domain/dto/reemplazar-software-stock.dto';
import { recortar } from './body-transforms.helpers';

export class ReemplazarSoftwareStockHttpDto implements ReemplazarSoftwareStockDto {
  @ApiProperty({
    description:
      'ID del software en stock cuya licencia reemplaza a la instalada en el equipo',
    example: 7,
    minimum: 1,
  })
  @Type(() => Number)
  @IsNotEmpty({ message: 'El ID de software es obligatorio' })
  @IsInt({ message: 'El ID de software debe ser un número entero' })
  @Min(1, { message: 'El ID de software debe ser mayor o igual a 1' })
  readonly id_software: number;

  @ApiProperty({
    description: 'Clave de la licencia específica que se instala en el equipo',
    example: 'XXXXX-YYYYY-ZZZZZ-AAAAA-BBBBB',
    maxLength: 150,
  })
  @Transform(recortar)
  @IsNotEmpty({ message: 'La licencia específica es obligatoria' })
  @IsString({ message: 'La licencia específica debe ser una cadena de texto' })
  @MaxLength(150, {
    message: 'La licencia específica no puede exceder los 150 caracteres',
  })
  readonly licencia_especifica: string;

  @ApiProperty({
    description: 'Fecha de instalación de la nueva licencia (ISO 8601)',
    example: '2026-11-17',
  })
  @Transform(recortar)
  @IsNotEmpty({ message: 'La fecha de instalación es obligatoria' })
  @IsDateString(
    { strict: true },
    { message: 'La fecha de instalación debe ser una fecha válida (ISO 8601)' },
  )
  readonly fecha_instalacion: string;

  @ApiProperty({
    description: 'Motivo del cambio de licencia',
    example: 'La licencia anterior venció y no fue renovada',
    maxLength: 1000,
  })
  @Transform(recortar)
  @IsNotEmpty({ message: 'El motivo del cambio es obligatorio' })
  @IsString({ message: 'El motivo del cambio debe ser una cadena de texto' })
  @MaxLength(1000, {
    message: 'El motivo del cambio no puede exceder los 1000 caracteres',
  })
  readonly motivo_cambio: string;
}
