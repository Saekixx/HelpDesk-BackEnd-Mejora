import { BaseCitaState } from './base-cita.state';

export class CanceladaState extends BaseCitaState {
  readonly name = 'Cancelada';
  // Estado terminal: no permite completar, poner en camino, reprogramar ni volver a cancelar
}