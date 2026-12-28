// src/equipos/domain/exceptions/equipo.exceptions.ts
import { DomainException } from '@/common/domain/domain.exception';

export class EquipoNotFoundException extends DomainException {
  constructor() {
    super('Equipo no encontrado', 404);
  }
}

export class EquipoAlreadyExistsException extends DomainException {
  constructor() {
    super('El número de serie ya está registrado en otro equipo', 409);
  }
}

export class ComponenteHardwareNotFoundException extends DomainException {
  constructor() {
    super('Componente de hardware no encontrado', 404);
  }
}

export class ComponenteNoInstaladoException extends DomainException {
  constructor() {
    super(
      'El componente saliente no está instalado actualmente en este equipo',
      404,
    );
  }
}

export class ClienteEquipoNoDisponibleException extends DomainException {
  constructor() {
    super('El cliente seleccionado no existe o está inactivo', 404);
  }
}

export class SucursalEquipoNoDisponibleException extends DomainException {
  constructor() {
    super('La sucursal seleccionada no existe o está inactiva', 404);
  }
}

export class AreaEquipoNoDisponibleException extends DomainException {
  constructor() {
    super('El área seleccionada no existe o está inactiva', 404);
  }
}

export class TrabajadorEquipoNoDisponibleException extends DomainException {
  constructor() {
    super('El trabajador asignado no existe o está inactivo', 404);
  }
}

export class SucursalNoPerteneceAClienteException extends DomainException {
  constructor() {
    super('La sucursal seleccionada no pertenece al cliente indicado', 400);
  }
}

export class AreaNoPerteneceASucursalException extends DomainException {
  constructor() {
    super('El área seleccionada no pertenece a la sucursal indicada', 400);
  }
}

export class TrabajadorNoPerteneceAClienteException extends DomainException {
  constructor() {
    super('El trabajador seleccionado no pertenece al cliente indicado', 400);
  }
}

export class EquipoInactivoException extends DomainException {
  constructor() {
    super('El equipo está desactivado y no se puede asignar', 409);
  }
}

// El componente existe pero no se puede montar: no está en estado Disponible
// o ya figura instalado en un equipo (409).
export class ComponenteNoDisponibleException extends DomainException {
  constructor() {
    super(
      'El componente no está disponible para instalar: debe estar en estado Disponible y sin equipo asignado',
      409,
    );
  }
}

// Ya existe un componente de hardware con ese número de serie (409).
export class NumeroSerieComponenteDuplicadoException extends DomainException {
  constructor() {
    super(
      'El número de serie ya está registrado en otro componente de hardware',
      409,
    );
  }
}

export class TecnicoResponsableNoDisponibleException extends DomainException {
  constructor() {
    super('El técnico responsable seleccionado no existe', 404);
  }
}

// El identificador del usuario autenticado (claim `sub` del JWT) no es un
// entero positivo, así que no puede registrarse como técnico responsable (401).
export class IdTecnicoInvalidoException extends DomainException {
  constructor() {
    super('El identificador del usuario autenticado no es válido', 401);
  }
}

// Una fecha del body no es una fecha ISO 8601 real (p. ej. 2026-02-30) o está
// fuera del rango admitido (400).
export class FechaInvalidaException extends DomainException {
  constructor(campo: string) {
    super(`La ${campo} no es una fecha válida`, 400);
  }
}

// El equipo existe pero está desactivado o retirado: no admite que se le
// instalen componentes (409).
export class EquipoInactivoParaComponentesException extends DomainException {
  constructor() {
    super(
      'El equipo está desactivado o retirado y no admite instalar componentes',
      409,
    );
  }
}

// El software no existe o no está activo (is_active = false o estado distinto
// de "Activo"), por lo que no se puede asignar a un equipo (404).
export class SoftwareNotFoundException extends DomainException {
  constructor() {
    super('El software no existe o no está activo', 404);
  }
}

// El software activo ya consumió todos sus cupos (licencias_usadas >=
// limite_equipos) (409).
export class SoftwareSinLicenciasDisponiblesException extends DomainException {
  constructor() {
    super('El software no tiene licencias disponibles para asignar', 409);
  }
}

// La licencia específica ya está asignada de forma activa a otro equipo (409).
export class LicenciaEspecificaDuplicadaException extends DomainException {
  constructor() {
    super('La licencia específica ya está asignada a otro equipo', 409);
  }
}

// El equipo existe pero está desactivado o retirado: no admite que se le
// asigne software (409).
export class EquipoInactivoParaSoftwareException extends DomainException {
  constructor() {
    super(
      'El equipo está desactivado o retirado y no admite asignar software',
      409,
    );
  }
}

// El software pertenece a otro cliente distinto del dueño del equipo (400).
export class SoftwareNoPerteneceAClienteException extends DomainException {
  constructor() {
    super('El software seleccionado no pertenece al cliente del equipo', 400);
  }
}

// La asignación de software que sale no existe o ya no está activa (404).
export class SoftwareAsignadoSalienteNotFoundException extends DomainException {
  constructor() {
    super('La licencia saliente no existe o ya no está activa', 404);
  }
}

// La asignación de software que sale existe pero está instalada en otro equipo
// (400).
export class SoftwareSalienteNoPerteneceEquipoException extends DomainException {
  constructor() {
    super('La licencia saliente no pertenece a este equipo', 400);
  }
}
