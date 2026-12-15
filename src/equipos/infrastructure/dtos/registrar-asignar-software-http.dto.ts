import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { RegistrarAsignarSoftwareDto } from '@/equipos/domain/dto/registrar-asignar-software.dto';
import { recortar, recortarOUndefined } from './body-transforms.helpers';

export class RegistrarAsignarSoftwareHttpDto implements RegistrarAsignarSoftwareDto {
  @ApiProperty({
    description: 'Nombre del software',
    example: 'Microsoft Office 2021 Professional',
    maxLength: 150,
  })
  @Transform(recortar)
  @IsNotEmpty({ message: 'El nombre del software es obligatorio' })
  @IsString({ message: 'El nombre del software debe ser una cadena de texto' })
  @MaxLength(150, {
    message: 'El nombre del software no puede exceder los 150 caracteres',
  })
  readonly nombre_software: string;

  @ApiProperty({
    description: 'Proveedor de la licencia',
    example: 'Tecnoglobal S.A.C.',
    maxLength: 150,
  })
  @Transform(recortar)
  @IsNotEmpty({ message: 'El proveedor es obligatorio' })
  @IsString({ message: 'El proveedor debe ser una cadena de texto' })
  @MaxLength(150, {
    message: 'El proveedor no puede exceder los 150 caracteres',
  })
  readonly proveedor: string;

  @ApiProperty({
    description: 'Clave de la licencia específica del equipo',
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
    description: 'Correo de la cuenta asociada a la licencia',
    example: 'soporte@acme.com',
    maxLength: 150,
  })
  @IsOptional()
  @Transform(recortarOUndefined)
  @IsEmail({}, { message: 'El correo asociado debe ser un email válido' })
  @MaxLength(150, {
    message: 'El correo asociado no puede exceder los 150 caracteres',
  })
  readonly correo_asociado?: string;

  // Llega en texto plano y el caso de uso la cifra antes de guardarla. No se
  // recorta (los espacios pueden ser parte de la contraseña). El máximo es 64
  // y no 255: el cifrado AES-CBC expande el texto (IV + hex): 64 caracteres
  // dan 193 y siempre caben en password_enc VARCHAR(255).
  @ApiPropertyOptional({
    description:
      'Contraseña de la cuenta de la licencia, en texto plano. Se cifra antes de guardarse.',
    example: 'P@ssw0rd-Licencia',
    maxLength: 64,
  })
  @IsOptional()
  @IsString({ message: 'La contraseña debe ser una cadena de texto' })
  @MaxLength(64, {
    message: 'La contraseña no puede exceder los 64 caracteres',
  })
  readonly password_enc?: string;

  @ApiPropertyOptional({
    description:
      'URL completa o ruta relativa del archivo de la factura de compra',
    example: 'facturas/fac-001.pdf',
    maxLength: 255,
  })
  @IsOptional()
  @Transform(recortarOUndefined)
  @IsString({ message: 'La URL de la factura debe ser una cadena de texto' })
  @MaxLength(255, {
    message: 'La URL de la factura no puede exceder los 255 caracteres',
  })
  readonly url_factura?: string;

  @ApiProperty({
    description: 'Fecha de instalación del software (ISO 8601)',
    example: '2026-11-17',
  })
  @Transform(recortar)
  @IsNotEmpty({ message: 'La fecha de instalación es obligatoria' })
  @IsDateString(
    { strict: true },
    { message: 'La fecha de instalación debe ser una fecha válida (ISO 8601)' },
  )
  readonly fecha_instalacion: string;

  @ApiPropertyOptional({
    description: 'Fecha de vencimiento de la licencia (ISO 8601)',
    example: '2027-11-17',
  })
  @IsOptional()
  @Transform(recortarOUndefined)
  @IsDateString(
    { strict: true },
    { message: 'La fecha de vencimiento debe ser una fecha válida (ISO 8601)' },
  )
  readonly fecha_vencimiento?: string;

  @ApiPropertyOptional({
    description: 'Observaciones sobre el registro y la asignación',
    example: 'Licencia adquirida para el equipo de contabilidad',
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
