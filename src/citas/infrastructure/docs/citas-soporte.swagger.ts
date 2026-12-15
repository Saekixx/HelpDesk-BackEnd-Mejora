import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { CreateCitaDto } from '../dto/create-cita.dto';
import { EnCaminoCitaDto } from '../dto/en-camino-cita.dto';
import { ReprogramarCitaDto } from '../dto/reprogramar-cita.dto';
import { CompletarCitaDto } from '../dto/completar-cita.dto';
import { CancelarCitaDto } from '../dto/cancelar-cita.dto';

export function ApiGetCitasSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Obtener lista de citas de soporte con filtros y paginación',
      description:
        'Retorna las citas de soporte registradas permitiendo filtrar por búsqueda (técnico, cliente o ID de cita), cliente, sucursal, estado o fecha programada.',
    }),
    ApiQuery({
      name: 'page',
      required: false,
      type: Number,
      example: 1,
      description: 'Número de página para la paginación',
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      type: Number,
      example: 10,
      description: 'Cantidad de registros por página',
    }),
    ApiQuery({
      name: 'search',
      required: false,
      type: String,
      description:
        'Buscar por nombre/apellido del técnico, cliente o ID de cita',
    }),
    ApiQuery({
      name: 'id_cliente',
      required: false,
      type: Number,
      description: 'Filtrar por ID del cliente',
    }),
    ApiQuery({
      name: 'id_sucursal',
      required: false,
      type: Number,
      description: 'Filtrar por ID de la sucursal',
    }),
    ApiQuery({
      name: 'cliente_trabajador',
      required: false,
      type: Number,
      description: 'Filtrar por ID del usuario trabajador/cliente',
    }),
    ApiQuery({
      name: 'soporte_tecnico',
      required: false,
      type: Number,
      description: 'Filtrar por ID del usuario de soporte técnico (remoto)',
    }),
    ApiQuery({
      name: 'soporte_insitu',
      required: false,
      type: Number,
      description: 'Filtrar por ID del técnico de soporte insitu',
    }),
    ApiQuery({
      name: 'estado',
      required: false,
      enum: [
        'Pendiente',
        'En_Camino',
        'Completada',
        'Cancelada',
        'Reprogramada',
      ],
      description: 'Filtrar por estado de la cita',
    }),
    ApiQuery({
      name: 'fecha_programada',
      required: false,
      type: String,
      format: 'date',
      description: 'Filtrar por fecha programada (YYYY-MM-DD)',
    }),
    ApiResponse({
      status: 200,
      description: 'Citas de soporte obtenidas correctamente.',
    }),
    ApiResponse({
      status: 400,
      description: 'Parámetros de consulta inválidos.',
    }),
    ApiResponse({
      status: 401,
      description: 'Token JWT no válido o no enviado.',
    }),
  );
}

export function ApiGetCitaDetalleSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Obtener detalle completo de una cita de soporte por ID',
      description:
        'Retorna toda la información detallada de una cita específica incluyendo técnico, cliente, sucursal (con coordenadas), área, trabajador y equipo.',
    }),
    ApiParam({
      name: 'id',
      description: 'ID único de la cita de soporte',
      type: Number,
      example: 1,
    }),
    ApiResponse({
      status: 200,
      description: 'Cita de soporte obtenida exitosamente.',
    }),
    ApiResponse({
      status: 404,
      description: 'Cita de soporte no encontrada.',
    }),
    ApiResponse({
      status: 401,
      description: 'Token JWT no válido o no enviado.',
    }),
  );
}

export function ApiCreateCitaAndDerivateTicketSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Crear cita de soporte y derivar ticket a InSitu',
      description:
        'Valida el token de bloqueo temporal (SoftLock), crea la cita de soporte, deriva el ticket a InSitu y registra la auditoría.',
    }),
    ApiBody({ type: CreateCitaDto }),
    ApiResponse({
      status: 201,
      description: 'Cita creada y ticket derivado exitosamente.',
    }),
    ApiResponse({
      status: 400,
      description: 'Token de bloqueo no válido o expirado.',
    }),
    ApiResponse({
      status: 404,
      description: 'Ticket no encontrado.',
    }),
  );
}

export function ApiPonerEnCaminoCitaSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Marcar cita de soporte como En_Camino',
      description:
        'Cambia el estado de la cita a En_Camino e inicia la trazabilidad del traslado.',
    }),
    ApiParam({
      name: 'id',
      description: 'ID único de la cita de soporte',
      type: Number,
      example: 1,
    }),
    ApiBody({ type: EnCaminoCitaDto, required: false }),
    ApiResponse({
      status: 200,
      description: 'Cita marcada como En_Camino exitosamente.',
    }),
    ApiResponse({
      status: 400,
      description: 'Transición de estado no permitida.',
    }),
    ApiResponse({
      status: 404,
      description: 'Cita de soporte no encontrada.',
    }),
  );
}

export function ApiReprogramarCitaSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Reprogramar cita de soporte',
      description:
        'Actualiza fecha, hora y motivo de reprogramación (o ajuste de horario) y cambia el estado a Reprogramada.',
    }),
    ApiParam({
      name: 'id',
      description: 'ID único de la cita de soporte',
      type: Number,
      example: 1,
    }),
    ApiBody({ type: ReprogramarCitaDto }),
    ApiResponse({
      status: 200,
      description: 'Cita reprogramada exitosamente.',
    }),
    ApiResponse({
      status: 400,
      description: 'Datos inválidos o transición no permitida.',
    }),
    ApiResponse({
      status: 404,
      description: 'Cita de soporte no encontrada.',
    }),
  );
}

export function ApiCompletarCitaSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Completar cita de soporte',
      description:
        'Registra las observaciones del diagnóstico físico y cambia el estado de la cita a Completada.',
    }),
    ApiParam({
      name: 'id',
      description: 'ID único de la cita de soporte',
      type: Number,
      example: 1,
    }),
    ApiBody({ type: CompletarCitaDto }),
    ApiResponse({
      status: 200,
      description: 'Cita completada exitosamente.',
    }),
    ApiResponse({
      status: 400,
      description: 'Observaciones faltantes o transición no permitida.',
    }),
    ApiResponse({
      status: 404,
      description: 'Cita de soporte no encontrada.',
    }),
  );
}

export function ApiCancelarCitaSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Cancelar cita de soporte',
      description:
        'Registra el motivo de cancelación y cambia el estado de la cita a Cancelada.',
    }),
    ApiParam({
      name: 'id',
      description: 'ID único de la cita de soporte',
      type: Number,
      example: 1,
    }),
    ApiBody({ type: CancelarCitaDto }),
    ApiResponse({
      status: 200,
      description: 'Cita cancelada exitosamente.',
    }),
    ApiResponse({
      status: 400,
      description: 'Motivo faltante o transición no permitida.',
    }),
    ApiResponse({
      status: 404,
      description: 'Cita de soporte no encontrada.',
    }),
  );
}