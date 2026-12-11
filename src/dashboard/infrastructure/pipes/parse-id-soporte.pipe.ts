// src/dashboard/infrastructure/pipes/parse-id-soporte.pipe.ts
import {
  Injectable,
  PipeTransform,
  UnauthorizedException,
} from '@nestjs/common';

// El login firma `sub` como string (String(id_usuario)), por lo que en runtime llega "2"
// aunque JwtPayload lo tipe como number; Prisma exige Int, así que se convierte y valida aquí.
@Injectable()
export class ParseIdSoportePipe implements PipeTransform<unknown, number> {
  transform(value: unknown): number {
    const id =
      typeof value === 'string'
        ? /^\d+$/.test(value)
          ? Number(value)
          : NaN
        : value;

    if (typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0) {
      throw new UnauthorizedException(
        'El token no contiene un identificador de usuario válido',
      );
    }

    return id;
  }
}
