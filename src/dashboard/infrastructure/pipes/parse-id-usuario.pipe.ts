// src/dashboard/infrastructure/pipes/parse-id-usuario.pipe.ts
import {
  Injectable,
  PipeTransform,
  UnauthorizedException,
} from '@nestjs/common';

// Convierte el `sub` del JWT (id del usuario autenticado) a entero positivo. El login lo firma como
// string (String(id_usuario)), por lo que en runtime llega "2" aunque JwtPayload lo tipe como number;
// Prisma exige Int, así que se convierte y valida aquí. Sirve para cualquier rol (soporte, trabajador...).
@Injectable()
export class ParseIdUsuarioPipe implements PipeTransform<unknown, number> {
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
