import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { RegistrarReemplazarSoftwareDto } from '@/equipos/domain/dto/registrar-reemplazar-software.dto';
import { TipoLicencia } from '@/equipos/domain/enums/tipo-licencia.enum';
import { recortar, recortarOUndefined } from './body-transforms.helpers';

export class RegistrarReemplazarSoftwareHttpDto implements RegistrarReemplazarSoftwareDto {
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
    description: 'Categoría del software',
    example: 'Ofimática',
    maxLength: 100,
  })
  @Transform(recortar)
  @IsNotEmpty({ message: 'La categoría es obligatoria' })
  @IsString({ message: 'La categoría debe ser una cadena de texto' })
  @MaxLength(100, {
    message: 'La categoría no puede exceder los 100 caracteres',
  })
  readonly categoria: string;

  @ApiProperty({
    description: 'Tipo de licencia del software',
    enum: TipoLicencia,
    example: TipoLicencia.Monousuario_OEM,
  })
  @Transform(recortar)
  @IsNotEmpty({ message: 'El tipo de licencia es obligatorio' })
  @IsEnum(TipoLicencia, {
    message: `El tipo de licencia debe ser uno de: ${Object.values(TipoLicencia).join(', ')}`,
  })
  readonly tipo_licencia: TipoLicencia;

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

  @ApiPropertyOptional({
    description:
      'Fecha de vencimiento de la licencia (ISO 8601). Se omite en licencias sin vencimiento.',
    example: '2027-11-17',
  })
  @IsOptional()
  @Transform(recortarOUndefined)
  @IsDateString(
    { strict: true },
    { message: 'La fecha de vencimiento debe ser una fecha válida (ISO 8601)' },
  )
  readonly fecha_vencimiento?: string;

  @ApiProperty({
    description: 'Motivo del cambio de licencia',
    example: 'La licencia anterior venció y se adquirió una nueva',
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
