/** Request para obtener opciones de software disponibles por sucursal. */
export interface GetSoftwareOptionsQueryDto {
  id_sucursal: number;
  /** Si es true (por defecto), solo retorna software que no haya alcanzado su límite de equipos */
  solo_disponibles?: boolean;
}

/** Item del listado simplificado de software para selectores. */
export interface SoftwareOptionResponseDto {
  id: number;
  nombre: string;
  id_cliente?: number | null;
  id_sucursal?: number | null;
  licencias_usadas?: number | null;
  limite_equipos?: number | null;
  cupos_disponibles?: number | null;
  licencia_master_key?: string;
}