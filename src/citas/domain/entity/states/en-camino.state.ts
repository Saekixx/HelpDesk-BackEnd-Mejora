import { BaseCitaState } from './base-cita.state';
import { CitaSoporte } from '../cita-soporte.entity';
import { CompletadaState } from './completada.state';
import { CanceladaState } from './cancelada.state';
import { ReprogramadaState } from './reprogramada.state';

export class EnCaminoState extends BaseCitaState {
  readonly name = 'En_Camino';

  ponerEnCamino(): void {
    // Ya se encuentra en camino
  }

  completar(cita: CitaSoporte, observaciones: string, horaFin?: Date): void {
    cita.setObservaciones(observaciones);
    cita.setHoraFin(horaFin ?? new Date());
    cita.changeState(new CompletadaState());
  }

  cancelar(cita: CitaSoporte, motivo?: string): void {
    if (motivo) cita.setObservaciones(motivo);
    cita.changeState(new CanceladaState());
  }

  reprogramar(
    cita: CitaSoporte,
    fechaProgramada: Date,
    horaInicio: Date,
    horaFin?: Date | null,
    motivo?: string,
  ): void {
    cita.setProgramacion(fechaProgramada, horaInicio, horaFin, motivo);
    cita.changeState(new ReprogramadaState());
  }
}