// src/equipos/domain/dto/asignar-software-stock.dto.ts

// Contrato de dominio para asignar a un equipo una licencia de software que
// está en stock. El id del equipo se recibe por separado (parámetro de ruta) y
// el técnico responsable lo toma el controlador del usuario autenticado.
export interface AsignarSoftwareStockDto {
  id_software: number;
  licencia_especifica: string;
  observaciones?: string;
}
