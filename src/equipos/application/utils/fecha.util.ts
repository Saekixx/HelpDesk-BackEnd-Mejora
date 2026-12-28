// src/equipos/application/utils/fecha.util.ts
import { FechaInvalidaException } from '@/equipos/domain/exceptions/equipo.exceptions';

const SOLO_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const FECHA_HORA_SIN_ZONA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/;

// Rango razonable para fechas de inventario; evita valores que MySQL no puede
// almacenar (DATETIME/DATE) y errores de tipeo como el año 0002.
const ANIO_MIN = 1970;
const ANIO_MAX = 2100;

// Convierte una fecha ISO 8601 del body a Date de forma determinista:
// - "2026-11-17" se interpreta como medianoche UTC.
// - "2026-11-17T10:30:00" (sin zona) se interpreta como UTC, no en la zona
//   horaria del servidor.
// - Con zona ("...Z" o "...-05:00") se respeta tal cual.
// Lanza FechaInvalidaException si no es una fecha real: JS acepta
// "2026-02-30" y la desborda en silencio a "2026-03-02", así que en fechas
// sin hora se verifica que el día no haya cambiado.
export function parseFechaIso(valor: string, campo: string): Date {
  const texto = String(valor ?? '').trim();
  const soloFecha = SOLO_FECHA.test(texto);

  const iso = soloFecha
    ? `${texto}T00:00:00.000Z`
    : FECHA_HORA_SIN_ZONA.test(texto)
      ? `${texto}Z`
      : texto;

  const fecha = new Date(iso);
  const anio = fecha.getUTCFullYear();

  if (
    Number.isNaN(fecha.getTime()) ||
    anio < ANIO_MIN ||
    anio > ANIO_MAX ||
    (soloFecha && fecha.toISOString().slice(0, 10) !== texto)
  ) {
    throw new FechaInvalidaException(campo);
  }
  return fecha;
}

// Igual que parseFechaIso para campos opcionales: sin valor devuelve undefined.
export function parseFechaIsoOpcional(
  valor: string | undefined,
  campo: string,
): Date | undefined {
  return valor ? parseFechaIso(valor, campo) : undefined;
}
