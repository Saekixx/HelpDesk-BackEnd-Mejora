// src/equipos/domain/dto/registrar-reemplazar-software-data.dto.ts
import { TipoLicencia } from '../enums/tipo-licencia.enum';

// Datos que el caso de uso entrega al repositorio para reemplazar una licencia
// instalada en un equipo por un software nuevo que se registra en el mismo
// acto. El id del equipo y el de la asignación saliente se reciben por
// separado (parámetros de ruta). El cliente y la sucursal se heredan del
// equipo; el cupo (1) y el estado (Activo) los fija el repositorio.
// `passwordEnc` llega ya cifrado: el repositorio no lo transforma. El correo,
// la contraseña y el vencimiento son opcionales (columnas nulables): una
// licencia perpetua u OEM puede no tener vencimiento ni cuenta asociada.
export interface RegistrarYReemplazarSoftwareData {
  nombreSoftware: string;
  categoria: string;
  tipoLicencia: TipoLicencia;
  proveedor: string;
  licenciaEspecifica: string;
  correoAsociado?: string;
  passwordEnc?: string;
  fechaInstalacion: Date;
  fechaVencimiento?: Date;
  motivoCambio: string;
  idTecnico?: number;
}
