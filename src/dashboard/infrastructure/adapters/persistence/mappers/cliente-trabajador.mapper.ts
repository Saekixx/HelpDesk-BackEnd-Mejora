// src/dashboard/infrastructure/adapters/persistence/mappers/cliente-trabajador.mapper.ts
import {
  ClienteAvisoImportante,
  ClienteAvisoTipo,
  ClienteCitaActiva,
  ClienteTecnicoAsignado,
  ClienteTicketRecienteItem,
  ClienteTrabajadorKpis,
  ClienteVolumenTickets,
} from '../../../../domain/entities/cliente-trabajador-dashboard.entity';
import {
  SoporteCitaEstado,
  SoporteTicketEstado,
} from '../../../../domain/entities/soporte-remoto-dashboard.entity';
import {
  buildDayWindow,
  countByLocalDay,
  formatDbDate,
  formatFranjaHoraria,
} from '../helpers/dashboard-date.helpers';

interface NombreRaw {
  nombre: string;
  apellido: string;
}

export interface ClienteTrabajadorRaw {
  nombre: string;
  apellido: string;
  clientes: { nombre_principal: string } | null;
  sucursales: { nombre_sucursal: string } | null;
  area: { nombre_area: string } | null;
}

export type ClienteTrabajadorConteos = Pick<
  ClienteTrabajadorKpis,
  | 'pendientesAsignacion'
  | 'enAtencion'
  | 'visitaTecnicaEnEspera'
  | 'cerradosTotal'
  | 'cerradosEstaSemana'
>;

export interface ClienteCitaRaw {
  id_cita: number;
  fecha_programada: Date;
  hora_inicio: Date;
  hora_fin: Date | null;
  estado: string | null;
  observaciones: string | null;
  usuarios: NombreRaw;
  sucursales: { nombre_sucursal: string };
}

export interface ClienteTicketRecienteRaw {
  id_tickets: number;
  pin: string;
  asunto: string;
  estado: string | null;
  id_equipo: number;
  created_at: Date | null;
  updated_at: Date | null;
  equipos: {
    nombre_equipo: string | null;
    num_serie: string | null;
    marca_modelo: string | null;
    tipo: string;
    sucursales: { nombre_sucursal: string } | null;
  };
  usuarios_tickets_id_soporteTousuarios: NombreRaw | null;
  citas_soporte: { usuarios: NombreRaw }[];
}

export interface ClienteTecnicoAsignadoRaw {
  pin: string;
  asunto: string;
  estado: string | null;
  usuarios_tickets_id_soporteTousuarios:
    | (NombreRaw & {
        id_usuario: number;
        correo: string | null;
        telefono: string | null;
      })
    | null;
  citas_soporte: ClienteCitaRaw[];
}

export interface ClienteAvisoRaw {
  id_tickets: number;
  pin: string;
  asunto: string;
  estado: string | null;
  updated_at: Date | null;
  usuarios_tickets_id_soporteTousuarios: NombreRaw | null;
  citas_soporte: ClienteCitaRaw[];
}

const nombreCompleto = (usuario: NombreRaw): string =>
  `${usuario.nombre} ${usuario.apellido}`.trim();

// Orden de relevancia de los avisos: lo más accionable primero
const PRIORIDAD_AVISO: Record<ClienteAvisoTipo, number> = {
  VISITA_PROGRAMADA: 0,
  REABIERTO: 1,
  ESPERA_REPUESTO: 2,
  INFO_ADICIONAL: 3,
};

// dd/MM/yyyy a partir de un YYYY-MM-DD (sin pasar por Date: evita desfases de zona horaria)
const formatFechaLegible = (fecha: string): string =>
  fecha.split('-').reverse().join('/');

export class ClienteTrabajadorMapper {
  public static toKpis(
    raw: ClienteTrabajadorRaw,
    conteos: ClienteTrabajadorConteos,
  ): ClienteTrabajadorKpis {
    return {
      ...conteos,
      nombreCompleto: nombreCompleto(raw),
      empresaNombre: raw.clientes?.nombre_principal ?? null,
      sucursalNombre: raw.sucursales?.nombre_sucursal ?? null,
      areaNombre: raw.area?.nombre_area ?? null,
    };
  }

  public static toTicketReciente(
    raw: ClienteTicketRecienteRaw,
  ): ClienteTicketRecienteItem {
    const { equipos } = raw;
    const soporte = raw.usuarios_tickets_id_soporteTousuarios;
    const tecnicoInSitu = raw.citas_soporte[0]?.usuarios;

    return {
      idTicket: raw.id_tickets,
      pin: raw.pin,
      asunto: raw.asunto,
      estado: (raw.estado ?? 'Pendiente') as SoporteTicketEstado,
      equipoNombre:
        equipos.nombre_equipo ?? equipos.num_serie ?? `EQ-${raw.id_equipo}`,
      equipoModelo: equipos.marca_modelo ?? equipos.tipo,
      sucursalNombre: equipos.sucursales?.nombre_sucursal ?? 'Sin sucursal',
      tecnicoRemotoNombre: soporte ? nombreCompleto(soporte) : null,
      tecnicoInSituNombre: tecnicoInSitu ? nombreCompleto(tecnicoInSitu) : null,
      createdAt: raw.created_at,
      updatedAt: raw.updated_at,
    };
  }

  private static toCitaActiva(raw: ClienteCitaRaw): ClienteCitaActiva {
    return {
      idCita: raw.id_cita,
      fechaProgramada: formatDbDate(raw.fecha_programada),
      franjaHoraria: formatFranjaHoraria(raw.hora_inicio, raw.hora_fin),
      estadoCita: (raw.estado ?? 'Pendiente') as SoporteCitaEstado,
      tecnicoInSituNombre: nombreCompleto(raw.usuarios),
      sucursalNombre: raw.sucursales.nombre_sucursal,
      observaciones: raw.observaciones,
    };
  }

  public static toTecnicoAsignado(
    raw: ClienteTecnicoAsignadoRaw,
  ): ClienteTecnicoAsignado | null {
    const soporte = raw.usuarios_tickets_id_soporteTousuarios;
    if (!soporte) return null;

    const cita = raw.citas_soporte[0];

    return {
      idUsuario: soporte.id_usuario,
      nombreCompleto: nombreCompleto(soporte),
      correo: soporte.correo,
      telefono: soporte.telefono,
      ticketPin: raw.pin,
      ticketAsunto: raw.asunto,
      ticketEstado: (raw.estado ?? 'Pendiente') as SoporteTicketEstado,
      citaActiva: cita ? ClienteTrabajadorMapper.toCitaActiva(cita) : null,
    };
  }

  public static toVolumenTickets(
    raw: {
      days: number;
      creadosAt: (Date | null)[];
      registradosMes: number;
      enAtencionActiva: number;
      cerradosTotal: number;
    },
    today = new Date(),
  ): ClienteVolumenTickets {
    const creadosPorDia = countByLocalDay(raw.creadosAt);

    return {
      registradosMes: raw.registradosMes,
      enAtencionActiva: raw.enAtencionActiva,
      cerradosTotal: raw.cerradosTotal,
      dias: buildDayWindow(raw.days, today).map(({ fecha, dia }) => ({
        fecha,
        dia,
        creados: creadosPorDia.get(fecha) ?? 0,
      })),
    };
  }

  // Un ticket genera a lo sumo un aviso, según su estado; sin datos suficientes no hay aviso
  private static toAviso(
    raw: ClienteAvisoRaw,
  ): (ClienteAvisoImportante & { updatedAt: Date | null }) | null {
    const soporteNombre = raw.usuarios_tickets_id_soporteTousuarios
      ? nombreCompleto(raw.usuarios_tickets_id_soporteTousuarios)
      : null;
    const base = {
      pinTicket: raw.pin,
      asuntoTicket: raw.asunto,
      estadoTicket: (raw.estado ?? 'Pendiente') as SoporteTicketEstado,
      soporteNombre,
      fechaProgramada: null as string | null,
      updatedAt: raw.updated_at,
    };
    const aviso = (
      tipo: ClienteAvisoTipo,
      titulo: string,
      detalle: string,
    ) => ({
      ...base,
      id: `${tipo}-${raw.id_tickets}`,
      tipo,
      titulo,
      detalle,
    });

    switch (raw.estado) {
      case 'Derivado_InSitu': {
        const cita = raw.citas_soporte[0];
        if (!cita) return null;

        const fecha = formatDbDate(cita.fecha_programada);
        return {
          ...aviso(
            'VISITA_PROGRAMADA',
            'Visita técnica programada',
            `${nombreCompleto(cita.usuarios)} visitará ${cita.sucursales.nombre_sucursal} el ${formatFechaLegible(fecha)} (${formatFranjaHoraria(cita.hora_inicio, cita.hora_fin)}).`,
          ),
          fechaProgramada: fecha,
        };
      }
      case 'Reabierto':
        return aviso(
          'REABIERTO',
          'Ticket reabierto',
          'Tu ticket fue reabierto y volvió a la cola de atención.',
        );
      case 'En_Espera_Repuesto':
        return aviso(
          'ESPERA_REPUESTO',
          'En espera de repuesto',
          'Tu ticket está detenido hasta que llegue el repuesto necesario.',
        );
      case 'En_Progreso':
        return soporteNombre
          ? aviso(
              'INFO_ADICIONAL',
              'Ticket en atención',
              `${soporteNombre} está trabajando en tu ticket.`,
            )
          : null;
      default:
        return null;
    }
  }

  public static toAvisos(raws: ClienteAvisoRaw[]): ClienteAvisoImportante[] {
    return raws
      .map((raw) => ClienteTrabajadorMapper.toAviso(raw))
      .filter((aviso) => aviso !== null)
      .sort(
        (a, b) =>
          PRIORIDAD_AVISO[a.tipo] - PRIORIDAD_AVISO[b.tipo] ||
          (a.fechaProgramada ?? '').localeCompare(b.fechaProgramada ?? '') ||
          (b.updatedAt?.getTime() ?? 0) - (a.updatedAt?.getTime() ?? 0),
      )
      .map(({ updatedAt: _updatedAt, ...aviso }) => aviso);
  }
}
