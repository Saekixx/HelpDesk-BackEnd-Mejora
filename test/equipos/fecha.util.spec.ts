import { describe, expect, it } from 'vitest';

import {
  parseFechaIso,
  parseFechaIsoOpcional,
} from '@/equipos/application/utils/fecha.util';
import { FechaInvalidaException } from '@/equipos/domain/exceptions/equipo.exceptions';

describe('parseFechaIso', () => {
  it('interpreta una fecha sin hora como medianoche UTC', () => {
    expect(parseFechaIso('2026-11-17', 'fecha').toISOString()).toBe(
      '2026-11-17T00:00:00.000Z',
    );
  });

  it('interpreta una fecha-hora sin zona como UTC (no como hora del servidor)', () => {
    expect(parseFechaIso('2026-11-17T10:30:00', 'fecha').toISOString()).toBe(
      '2026-11-17T10:30:00.000Z',
    );
    expect(parseFechaIso('2026-11-17T10:30', 'fecha').toISOString()).toBe(
      '2026-11-17T10:30:00.000Z',
    );
  });

  it('respeta la zona explícita (Z u offset)', () => {
    expect(parseFechaIso('2026-11-17T10:30:00Z', 'fecha').toISOString()).toBe(
      '2026-11-17T10:30:00.000Z',
    );
    expect(
      parseFechaIso('2026-11-17T10:30:00-05:00', 'fecha').toISOString(),
    ).toBe('2026-11-17T15:30:00.000Z');
  });

  it('recorta espacios alrededor', () => {
    expect(parseFechaIso(' 2026-11-17 ', 'fecha').toISOString()).toBe(
      '2026-11-17T00:00:00.000Z',
    );
  });

  it.each([
    '2026-02-30', // JS la desbordaría en silencio a 2026-03-02
    '2026-13-01',
    '2026-00-10',
    'no-es-fecha',
    '',
    '17/11/2026',
    '0002-01-01',
    '9999-01-01',
  ])('lanza FechaInvalidaException (400) con %j', (entrada) => {
    expect(() => parseFechaIso(entrada, 'fecha de instalación')).toThrow(
      FechaInvalidaException,
    );
  });

  it('incluye el nombre del campo en el mensaje', () => {
    expect(() => parseFechaIso('2026-02-30', 'fecha de compra')).toThrow(
      'La fecha de compra no es una fecha válida',
    );
  });
});

describe('parseFechaIsoOpcional', () => {
  it('devuelve undefined sin valor', () => {
    expect(parseFechaIsoOpcional(undefined, 'fecha')).toBeUndefined();
    expect(parseFechaIsoOpcional('', 'fecha')).toBeUndefined();
  });

  it('parsea cuando hay valor y rechaza si es inválido', () => {
    expect(parseFechaIsoOpcional('2026-10-05', 'fecha')).toBeInstanceOf(Date);
    expect(() => parseFechaIsoOpcional('2026-02-30', 'fecha')).toThrow(
      FechaInvalidaException,
    );
  });
});
