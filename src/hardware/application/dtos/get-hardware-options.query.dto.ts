import { EstadoHardware } from '@/hardware/domain/enums/estado-hardware.enum';
import { TipoComponente } from '@/hardware/domain/enums/tipo-componente.enum';

/**
 * Criterios de filtrado del listado simplificado de hardware para selectores
 * y autocompletados (GET /hardware/options).
 */
export interface GetHardwareOptionsQueryDto {
  search?: string; // Ej: "disco", "monitor", "instalado"
  estado?: EstadoHardware; // Ej: EstadoHardware.EN_MANTENIMIENTO
  tipo_componente?: TipoComponente;
  id_equipo_actual?: number;
}