// src/equipos/domain/dto/reemplazar-software-stock-data.dto.ts

// Datos que el caso de uso entrega al repositorio para reemplazar una licencia
// instalada en un equipo por otra de un software que está en stock. El id del
// equipo y el de la asignación saliente se reciben por separado (parámetros de
// ruta). La fecha de instalación y la de vencimiento las fija el repositorio;
// no forman parte del contrato.
export interface ReemplazarSoftwareStockData {
  idSoftware: number;
  licenciaEspecifica: string;
  motivoCambio: string;
  idTecnico?: number;
}
