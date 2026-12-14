// src/equipos/domain/dto/registrar-asignar-software.dto.ts

// Contrato de dominio para registrar un software nuevo y asignarlo a un equipo.
// El id del equipo se recibe por separado (parámetro de ruta) y el técnico
// responsable lo toma el controlador del usuario autenticado. Las fechas llegan
// en formato ISO 8601; el caso de uso las convierte a Date. `password_enc`
// llega en texto plano y el caso de uso lo cifra antes de persistirlo.
export interface RegistrarAsignarSoftwareDto {
  nombre_software: string;
  proveedor: string;
  licencia_especifica: string;
  correo_asociado?: string;
  password_enc?: string;
  url_factura?: string;
  fecha_instalacion: string;
  fecha_vencimiento?: string;
  observaciones?: string;
}
