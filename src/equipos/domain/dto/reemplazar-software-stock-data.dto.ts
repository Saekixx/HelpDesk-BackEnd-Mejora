// src/equipos/domain/dto/reemplazar-software-stock-data.dto.ts

// Datos que el caso de uso entrega al repositorio para reemplazar una licencia
// instalada en un equipo por otra de un software que está en stock. El id del
// equipo y el de la asignación saliente se reciben por separado (parámetros de
// ruta). La fecha de instalación la informa quien hace el cambio; la fecha de
// vencimiento no forma parte del contrato: la hereda el repositorio del
// software en stock.
export interface ReemplazarSoftwareStockData {
  idSoftware: number;
  licenciaEspecifica: string;
  fechaInstalacion: Date;
  motivoCambio: string;
  idTecnico?: number;
}
