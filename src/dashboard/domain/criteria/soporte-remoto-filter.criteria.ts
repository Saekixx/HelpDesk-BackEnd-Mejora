// src/dashboard/domain/criteria/soporte-remoto-filter.criteria.ts

export interface SoporteRemotoFilterCriteria {
  /** Ventana (en días, incluyendo hoy) del flujo de tickets */
  days: number;
  /** Máximo de tickets devueltos en la cola de trabajo */
  queueLimit: number;
}

export const SOPORTE_REMOTO_FILTER_DEFAULTS: SoporteRemotoFilterCriteria = {
  days: 7,
  queueLimit: 10,
};

export const SOPORTE_REMOTO_FILTER_MAX: SoporteRemotoFilterCriteria = {
  days: 31,
  queueLimit: 50,
};
