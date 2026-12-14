import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { AsignarSoftwareStockDto } from '@/equipos/domain/dto/asignar-software-stock.dto';
import { recortar, recortarOUndefined } from './body-transforms.helpers';

export class AsignarSoftwareStockHttpDto implements AsignarSoftwareStockDto {
  @ApiProperty({
    description: 'ID del software en stock que se va a asignar al equipo',
    example: 7,
    minimum: 1,
  })
  @Type(() => Number)
  @IsNotEmpty({ message: 'El ID de software es obligatorio' })
  @IsInt({ message: 'El ID de software debe ser un número entero' })
  @Min(1, { message: 'El ID de software debe ser mayor o igual a 1' })
  readonly id_software: number;

  @ApiProperty({
    description: 'Clave de la licencia específica que se asigna al equipo',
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

  @ApiPropertyOptional({
    description: 'Observaciones sobre la asignación',
    example: 'Licencia asignada para el área de contabilidad',
    maxLength: 1000,
  })
  @IsOptional()
  @Transform(recortarOUndefined)
  @IsString({ message: 'Las observaciones deben ser una cadena de texto' })
  @MaxLength(1000, {
    message: 'Las observaciones no pueden exceder los 1000 caracteres',
  })
  readonly observaciones?: string;
}
