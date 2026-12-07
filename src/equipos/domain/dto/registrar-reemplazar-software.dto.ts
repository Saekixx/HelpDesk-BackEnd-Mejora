// src/equipos/domain/dto/registrar-reemplazar-software.dto.ts
import { TipoLicencia } from '../enums/tipo-licencia.enum';

// Contrato de dominio para reemplazar una licencia instalada en un equipo por
// un software nuevo que se registra en el mismo acto. Los ids del equipo y de
// la asignación saliente se reciben por separado (parámetros de ruta) y el
// técnico responsable lo toma el controlador del usuario autenticado. Las
// fechas llegan en formato ISO 8601; el caso de uso las convierte a Date.
// `password_enc` llega en texto plano y el caso de uso lo cifra antes de
// persistirlo.
export interface RegistrarReemplazarSoftwareDto {
  nombre_software: string;
  categoria: string;
  tipo_licencia: TipoLicencia;
  proveedor: string;
  licencia_especifica: string;
  correo_asociado?: string;
  password_enc?: string;
  fecha_instalacion: string;
  fecha_vencimiento?: string;
  motivo_cambio: string;
}
