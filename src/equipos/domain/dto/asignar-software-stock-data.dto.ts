// src/equipos/domain/dto/asignar-software-stock-data.dto.ts

// Datos que el caso de uso entrega al repositorio para asignar a un equipo una
// licencia de software que está en stock. El id del equipo se recibe por
// separado (parámetro de ruta). El correo asociado, la fecha de vencimiento y
// la fecha de instalación los fija el repositorio; no forman parte del
// contrato.
export interface AsignarSoftwareStockData {
  idSoftware: number;
  licenciaEspecifica: string;
  observaciones?: string;
  idTecnico?: number;
}
