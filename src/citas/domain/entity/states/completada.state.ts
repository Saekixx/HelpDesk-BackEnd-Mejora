import { BaseCitaState } from './base-cita.state';

export class CompletadaState extends BaseCitaState {
  readonly name = 'Completada';
  // Estado terminal: hereda las excepciones de BaseCitaState para cualquier transición
}