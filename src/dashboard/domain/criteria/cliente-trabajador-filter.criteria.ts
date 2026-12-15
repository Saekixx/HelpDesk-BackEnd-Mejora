// src/dashboard/domain/criteria/cliente-trabajador-filter.criteria.ts

export interface ClienteTrabajadorFilterCriteria {
  /** Máximo de tickets devueltos en la lista de tickets recientes */
  limit: number;
  /** Ventana (en días, incluyendo hoy) del volumen de tickets */
  days: number;
}

export const CLIENTE_TRABAJADOR_FILTER_DEFAULTS: ClienteTrabajadorFilterCriteria =
  {
    limit: 10,
    days: 7,
  };

export const CLIENTE_TRABAJADOR_FILTER_MAX: ClienteTrabajadorFilterCriteria = {
  limit: 30,
  days: 31,
};

// Entero dentro de 1..max; si no es un número finito usa el valor por defecto
const clamp = (
  value: number | undefined,
  fallback: number,
  max: number,
): number =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.min(Math.max(Math.trunc(value), 1), max)
    : fallback;

export const normalizeClienteTrabajadorCriteria = (
  criteria: Partial<ClienteTrabajadorFilterCriteria> = {},
): ClienteTrabajadorFilterCriteria => ({
  limit: clamp(
    criteria.limit,
    CLIENTE_TRABAJADOR_FILTER_DEFAULTS.limit,
    CLIENTE_TRABAJADOR_FILTER_MAX.limit,
  ),
  days: clamp(
    criteria.days,
    CLIENTE_TRABAJADOR_FILTER_DEFAULTS.days,
    CLIENTE_TRABAJADOR_FILTER_MAX.days,
  ),
});
