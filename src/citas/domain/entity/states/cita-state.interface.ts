import { CitaSoporte } from '../cita-soporte.entity';

export interface CitaState {
  readonly name: string;
  ponerEnCamino(cita: CitaSoporte): void;
  completar(cita: CitaSoporte, observaciones: string, horaFin?: Date): void;
  cancelar(cita: CitaSoporte, motivo?: string): void;
  reprogramar(
    cita: CitaSoporte,
    fechaProgramada: Date,
    horaInicio: Date,
    horaFin?: Date | null,
    motivo?: string,
  ): void;
}