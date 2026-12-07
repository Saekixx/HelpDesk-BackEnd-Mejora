// src/equipos/domain/dto/reemplazar-software-stock.dto.ts

// Contrato de dominio para reemplazar una licencia instalada en un equipo por
// otra de un software que está en stock. Los ids del equipo y de la asignación
// saliente se reciben por separado (parámetros de ruta) y el técnico
// responsable lo toma el controlador del usuario autenticado. La fecha llega
// en formato ISO 8601; el caso de uso la convierte a Date.
export interface ReemplazarSoftwareStockDto {
  id_software: number;
  licencia_especifica: string;
  fecha_instalacion: string;
  motivo_cambio: string;
}
