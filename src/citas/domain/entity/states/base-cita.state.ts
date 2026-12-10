import { CitaState } from './cita-state.interface';
import { CitaSoporte } from '../cita-soporte.entity';

export abstract class BaseCitaState implements CitaState {
  abstract readonly name: string;

  ponerEnCamino(cita: CitaSoporte): void {
    throw new Error(
      `Transición inválida: no se puede pasar a 'En_Camino' desde '${this.name}'.`,
    );
  }

  completar(cita: CitaSoporte, observaciones: string, horaFin?: Date): void {
    throw new Error(
      `Transición inválida: no se puede completar una cita en estado '${this.name}'.`,
    );
  }

  cancelar(cita: CitaSoporte, motivo?: string): void {
    throw new Error(
      `Transición inválida: no se puede cancelar una cita en estado '${this.name}'.`,
    );
  }

  reprogramar(
    cita: CitaSoporte,
    fechaProgramada: Date,
    horaInicio: Date,
    horaFin?: Date | null,
    motivo?: string,
  ): void {
    throw new Error(
      `Transición inválida: no se puede reprogramar una cita en estado '${this.name}'.`,
    );
  }
}