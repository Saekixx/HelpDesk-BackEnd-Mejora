// src/equipos/domain/dto/registrar-asignar-software-data.dto.ts

// Datos que el caso de uso entrega al repositorio para registrar un software
// nuevo (licencia individual) y asignarlo al equipo en el mismo acto. El id del
// equipo se recibe por separado (parámetro de ruta). El cliente y la sucursal
// se heredan del equipo; el cupo (1) y el estado (Activo) los fija el
// repositorio. `passwordEnc` llega ya cifrado: el repositorio no lo transforma.
export interface RegistrarYAsignarSoftwareData {
  nombreSoftware: string;
  proveedor: string;
  licenciaEspecifica: string;
  correoAsociado?: string;
  passwordEnc?: string;
  urlFactura?: string;
  fechaInstalacion: Date;
  fechaVencimiento?: Date;
  observaciones?: string;
  idTecnico?: number;
}
