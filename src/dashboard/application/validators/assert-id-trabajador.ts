// src/dashboard/application/validators/assert-id-trabajador.ts
import { BadRequestException } from '@nestjs/common';

// Prisma exige Int en `id_trabajador`: rechaza strings, decimales, NaN, 0 y negativos
export function assertIdTrabajador(idTrabajador: number): void {
  if (!Number.isInteger(idTrabajador) || idTrabajador <= 0) {
    throw new BadRequestException('idTrabajador debe ser un entero positivo');
  }
}
