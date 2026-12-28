import { describe, expect, it } from 'vitest';

import { normalizarIdTecnico } from '@/equipos/application/utils/id-tecnico.util';
import { IdTecnicoInvalidoException } from '@/equipos/domain/exceptions/equipo.exceptions';

describe('normalizarIdTecnico', () => {
  it.each([
    ['1', 1],
    [' 42 ', 42],
    [7, 7],
  ])('convierte %j en el entero %i', (entrada, esperado) => {
    const id = normalizarIdTecnico(entrada);
    expect(id).toBe(esperado);
    expect(typeof id).toBe('number');
  });

  it.each([undefined, null, ''])('devuelve undefined con %j', (entrada) => {
    expect(normalizarIdTecnico(entrada)).toBeUndefined();
  });

  it.each([
    'abc',
    '1.5',
    '-3',
    '0',
    'NaN',
    '1e3',
    '99999999999999999999',
    NaN,
    0,
    -1,
    2.5,
    Infinity,
    {},
    [],
    true,
  ])('lanza IdTecnicoInvalidoException (401) con %j', (entrada) => {
    expect(() => normalizarIdTecnico(entrada)).toThrow(
      IdTecnicoInvalidoException,
    );
    try {
      normalizarIdTecnico(entrada);
    } catch (error) {
      expect((error as IdTecnicoInvalidoException).statusCode).toBe(401);
    }
  });
});
