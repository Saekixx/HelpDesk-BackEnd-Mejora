// src/equipos/application/utils/id-tecnico.util.ts
import { IdTecnicoInvalidoException } from '@/equipos/domain/exceptions/equipo.exceptions';

// El claim `sub` del JWT se firma como string (login/register) aunque
// `JwtPayload.sub` esté tipado como number, así que en tiempo de ejecución
// llega como "1". Prisma rechaza un string en una columna Int
// (`id_tecnico_resp`), por eso el id se normaliza aquí antes de llegar al
// repositorio.
//
// Devuelve un entero positivo, o undefined si no hay valor (la columna admite
// null). Un valor presente pero inválido (NaN, 0, negativo, decimal, texto no
// numérico) lanza IdTecnicoInvalidoException en lugar de llegar a Prisma.
export function normalizarIdTecnico(valor: unknown): number | undefined {
  if (valor === undefined || valor === null) return undefined;

  const texto = typeof valor === 'string' ? valor.trim() : null;
  if (texto === '') return undefined;

  const id =
    texto !== null ? (/^\d+$/.test(texto) ? Number(texto) : NaN) : valor;

  if (typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0) {
    throw new IdTecnicoInvalidoException();
  }
  return id;
}
