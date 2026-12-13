// src/dashboard/infrastructure/adapters/persistence/helpers/dashboard-date.helpers.ts

const DIAS_ABREVIADOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export const startOfDay = (date: Date): Date => {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
};

export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

/** Lunes 00:00 de la semana en curso (hora local del servidor). */
export const startOfWeek = (date: Date): Date => {
  const day = startOfDay(date);
  return addDays(day, -((day.getDay() + 6) % 7));
};

/** YYYY-MM-DD usando la hora local (consistente con startOfDay). */
export const formatLocalDate = (date: Date): string => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

export const getDiaAbreviado = (date: Date): string => DIAS_ABREVIADOS[date.getDay()];

/** Columnas @db.Date de Prisma llegan como medianoche UTC. */
export const formatDbDate = (date: Date): string => date.toISOString().slice(0, 10);

/** Columnas @db.Time de Prisma llegan como 1970-01-01THH:mm:ssZ. */
export const formatDbTime = (date: Date): string => date.toISOString().slice(11, 16);

/** Día 1 del mes en curso, 00:00 (hora local del servidor). */
export const startOfMonth = (date: Date): Date => {
  const result = startOfDay(date);
  result.setDate(1);
  return result;
};

/** "HH:mm - HH:mm" (o solo "HH:mm" si la cita no tiene hora de fin). */
export const formatFranjaHoraria = (horaInicio: Date, horaFin: Date | null): string => {
  const inicio = formatDbTime(horaInicio);
  return horaFin ? `${inicio} - ${formatDbTime(horaFin)}` : inicio;
};

/** Últimos `days` días (el más antiguo primero, hoy al final) con su fecha local y abreviatura. */
export const buildDayWindow = (
  days: number,
  today: Date = new Date(),
): { fecha: string; dia: string }[] => {
  const primerDia = addDays(startOfDay(today), -(days - 1));

  return Array.from({ length: days }, (_, i) => {
    const date = addDays(primerDia, i);
    return { fecha: formatLocalDate(date), dia: getDiaAbreviado(date) };
  });
};

/** Cuenta fechas por día local (YYYY-MM-DD), ignorando los null. */
export const countByLocalDay = (dates: (Date | null)[]): Map<string, number> => {
  const counts = new Map<string, number>();

  for (const date of dates) {
    if (!date) continue;
    const key = formatLocalDate(date);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return counts;
};
