// src/dashboard/domain/exceptions/dashboard.exceptions.ts
import { DomainException } from '@/common/domain/domain.exception';

export class ClienteTrabajadorNotFoundException extends DomainException {
  constructor() {
    super('Trabajador no encontrado', 404);
  }
}
