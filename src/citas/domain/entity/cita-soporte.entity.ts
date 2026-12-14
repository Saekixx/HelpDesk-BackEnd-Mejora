import { CitaState } from './states/cita-state.interface';
import { PendienteState } from './states/pendiente.state';
import { EnCaminoState } from './states/en-camino.state';
import { CompletadaState } from './states/completada.state';
import { CanceladaState } from './states/cancelada.state';
import { ReprogramadaState } from './states/reprogramada.state';

export type CitaEstado =
  | 'Pendiente'
  | 'En_Camino'
  | 'Completada'
  | 'Cancelada'
  | 'Reprogramada';

export interface CitaSoporteProps {
  id_cita?: number;
  id_ticket: number;
  id_tecnico: number;
  id_sucursal: number;
  fecha_programada: Date;
  hora_inicio: Date;
  hora_fin?: Date | null;
  estado?: CitaEstado | null;
  observaciones?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class CitaSoporte {
  public readonly id_cita?: number;
  public readonly id_ticket: number;
  public readonly id_tecnico: number;
  public readonly id_sucursal: number;
  public readonly createdAt: Date;

  private _fecha_programada: Date;
  private _hora_inicio: Date;
  private _hora_fin: Date | null;
  private _observaciones: string | null;
  private _updatedAt: Date;
  private _state: CitaState;

  constructor(props: CitaSoporteProps) {
    this.id_cita = props.id_cita;
    this.id_ticket = props.id_ticket;
    this.id_tecnico = props.id_tecnico;
    this.id_sucursal = props.id_sucursal;
    this._fecha_programada = props.fecha_programada;
    this._hora_inicio = props.hora_inicio;
    this._hora_fin = props.hora_fin ?? null;
    this._observaciones = props.observaciones ?? null;
    this.createdAt = props.createdAt ?? new Date();
    this._updatedAt = props.updatedAt ?? new Date();

    this._state = this.resolveStateInstance(props.estado ?? 'Pendiente');
  }

  public get fecha_programada(): Date {
    return this._fecha_programada;
  }

  public get hora_inicio(): Date {
    return this._hora_inicio;
  }

  public get hora_fin(): Date | null {
    return this._hora_fin;
  }

  public get estado(): CitaEstado {
    return this._state.name as CitaEstado;
  }

  public get observaciones(): string | null {
    return this._observaciones;
  }

  public get updatedAt(): Date {
    return this._updatedAt;
  }

  public changeState(newState: CitaState): void {
    this._state = newState;
    this._updatedAt = new Date();
  }

  public setObservaciones(observaciones: string): void {
    this._observaciones = observaciones;
    this._updatedAt = new Date();
  }

  public setHoraFin(horaFin: Date | null): void {
    this._hora_fin = horaFin;
    this._updatedAt = new Date();
  }

  public setProgramacion(
    fechaProgramada: Date,
    horaInicio: Date,
    horaFin?: Date | null,
    motivo?: string,
  ): void {
    this._fecha_programada = fechaProgramada;
    this._hora_inicio = horaInicio;
    if (horaFin !== undefined) {
      this._hora_fin = horaFin;
    }
    if (motivo) {
      this._observaciones = motivo;
    }
    this._updatedAt = new Date();
  }

  public ponerEnCamino(): void {
    this._state.ponerEnCamino(this);
  }

  /**
   * Regla de negocio: Completar cita con observaciones del diagnóstico físico
   */
  public completar(observaciones: string, horaFin?: Date): void {
    if (!observaciones || !observaciones.trim()) {
      throw new Error(
        'Las observaciones del diagnóstico físico son obligatorias para completar la cita.',
      );
    }
    this._state.completar(this, observaciones.trim(), horaFin);
  }

  public cancelar(motivo?: string): void {
    this._state.cancelar(this, motivo);
  }

  public reprogramar(
    fechaProgramada: Date,
    horaInicio: Date,
    horaFin?: Date | null,
    motivo?: string,
  ): void {
    this._state.reprogramar(this, fechaProgramada, horaInicio, horaFin, motivo);
  }

  public static create(props: CitaSoporteProps): CitaSoporte {
    if (!props.id_ticket || !props.id_tecnico || !props.id_sucursal) {
      throw new Error(
        'Ticket, técnico y sucursal son obligatorios para crear una cita.',
      );
    }
    return new CitaSoporte(props);
  }

  private resolveStateInstance(estado: CitaEstado): CitaState {
    switch (estado) {
      case 'Pendiente':
        return new PendienteState();
      case 'En_Camino':
        return new EnCaminoState();
      case 'Completada':
        return new CompletadaState();
      case 'Cancelada':
        return new CanceladaState();
      case 'Reprogramada':
        return new ReprogramadaState();
      default:
        return new PendienteState();
    }
  }
}