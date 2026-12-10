import { BaseCitaState } from './base-cita.state';
import { CitaSoporte } from '../cita-soporte.entity';
import { EnCaminoState } from './en-camino.state';
import { CompletadaState } from './completada.state';
import { CanceladaState } from './cancelada.state';
import { ReprogramadaState } from './reprogramada.state';

export class PendienteState extends BaseCitaState {
  readonly name = 'Pendiente';

  ponerEnCamino(cita: CitaSoporte): void {
    cita.changeState(new EnCaminoState());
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