// src/dashboard/infrastructure/adapters/persistence/mappers/dashboard.mapper.ts
import { 
  AdminDashboardMetrics, 
  IncidenciaCliente, 
  CitaHoySummary, 
  AlertaLicencia 
} from '../../../../domain/entities/admin-dashboard-metrics.entity';
import {
  SoporteCitaEstado,
  SoporteColaTicketItem,
  SoporteDerivacionInSituItem,
  SoporteFlujoSemanal,
  SoporteTicketEstado,
} from '../../../../domain/entities/soporte-remoto-dashboard.entity';
import {
  SoporteInsituColaCitaItem,
  SoporteInsituFlujoSemanal,
} from '../../../../domain/entities/soporte-insitu-dashboard.entity';
import {
  addDays,
  formatDbDate,
  formatDbTime,
  formatLocalDate,
  getDiaAbreviado,
  startOfDay,
} from '../helpers/dashboard-date.helpers';

// Resultados crudos de Prisma (solo los campos que consume cada mapeo)
export interface SoporteColaTicketRaw {
  id_tickets: number;
  pin: string;
  asunto: string;
  estado: string | null;
  es_software: boolean | null;
  id_equipo: number;
  created_at: Date | null;
  updated_at: Date | null;
  equipos: {
    nombre_equipo: string | null;
    num_serie: string | null;
    marca_modelo: string | null;
    tipo: string;
    clientes: { nombre_principal: string } | null;
    sucursales: { nombre_sucursal: string } | null;
  };
}

export interface SoporteDerivacionRaw {
  id_cita: number;
  id_ticket: number;
  fecha_programada: Date;
  hora_inicio: Date;
  hora_fin: Date | null;
  estado: string | null;
  observaciones: string | null;
  tickets: { pin: string; asunto: string; estado: string | null };
  sucursales: { nombre_sucursal: string };
  usuarios: { nombre: string; apellido: string };
}

export interface SoporteFlujoRaw {
  days: number;
  asignadosAt: (Date | null)[];
  cerradosAt: (Date | null)[];
  derivadosInSituTotal: number;
}

// Fila cruda que devuelve el select de la cola insitu en el repositorio:
// así se ve la cita de Prisma antes de convertirla a la entidad del front.
export interface SoporteInsituCitaRaw {
  id_cita: number;
  id_ticket: number;
  fecha_programada: Date;
  hora_inicio: Date;
  hora_fin: Date | null;
  estado: string | null;
  observaciones: string | null;
  tickets: {
    pin: string;
    asunto: string;
    estado: string | null;
    equipos: {
      id_equipo: number;
      nombre_equipo: string | null;
      num_serie: string | null;
      marca_modelo: string | null;
      tipo: string;
    };
  };
  sucursales: {
    nombre_sucursal: string;
    direccion: string;
    clientes: { nombre_principal: string } | null;
  };
}

export interface SoporteInsituFlujoRaw {
  days: number;
  asignadasAt: (Date | null)[];
  completadasAt: (Date | null)[];
}

export class DashboardMapper {
  
// Mapea los resultados crudos de las consultas de Prisma hacia la Entidad de Dominio global del Dashboard
  public static toDomain(raw: {
    ticketsEnProgreso: number;
    citasProgramadasHoy: number;
    totalClientes: { total: number; juridicas: number; naturales: number };
    equiposOperativos: { operativos: number; total: number };
    incidenciasPorCliente: any[];
    citasHoy: any[];
    volumen: { registrados: number; resueltos: number; historial: any[] };
    alertasLicencias: any[];
  }): AdminDashboardMetrics {

    // 1. Mapeo de incidencias por cliente y cálculo de porcentajes
    const totalTicketsGlobal = raw.volumen.registrados > 0 ? raw.volumen.registrados : 1;
    
    const incidenciasPorCliente: IncidenciaCliente[] = raw.incidenciasPorCliente.map((item) => {
      const count = item._count?.tickets ?? item.count ?? 0;
      const porcentaje = Number(((count / totalTicketsGlobal) * 100).toFixed(1));
      
      return {
        id_cliente: item.id_cliente,
        nombre_cliente: item.nombre_cliente ?? 'Cliente General',
        total_tickets: count,
        porcentaje,
      };
    });

    // 2. Mapeo de citas programadas para hoy (lista lateral)
    const citasHoy: CitaHoySummary[] = raw.citasHoy.map((cita) => {
      // Soportando la estructura actual de Prisma para citas y técnico
      const tecnicoNombre = cita.usuarios 
        ? `${cita.usuarios.nombre} ${cita.usuarios.apellido}` 
        : 'Sin asignar';

      const clienteNombre = cita.sucursales?.clientes?.nombre_empresa ?? 'Sucursal Principal';
      const sucursalNombre = cita.sucursales?.nombre_sucursal ?? 'Sede Central';

      return {
        id_cita: cita.id_cita,
        hora_inicio: cita.hora_inicio ? cita.hora_inicio.toString().substring(0, 5) : '08:00',
        hora_fin: cita.hora_fin ? cita.hora_fin.toString().substring(0, 5) : '09:00',
        cliente: clienteNombre,
        sucursal: sucursalNombre,
        asunto: cita.tickets?.asunto ?? cita.observaciones ?? 'Mantenimiento preventivo / Soporte',
        tecnico: tecnicoNombre,
        estado: cita.estado ?? 'Pendiente',
      };
    });

    // 3. Mapeo de alertas de licencias y software próximo a vencer
    const alertasLicencias: AlertaLicencia[] = raw.alertasLicencias.map((soft) => {
      const fechaCaducidad = new Date(soft.fechaCaducidad);
      const hoy = new Date();
      const diffTime = fechaCaducidad.getTime() - hoy.getTime();
      const diasParaVencer = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      return {
        id_software: soft.idSoftware,
        nombre_software: soft.nombreSoftware,
        dias_para_vencer: diasParaVencer >= 0 ? diasParaVencer : 0,
        puestos_asignados: soft._count?.softwareEquipos ?? 0,
        estado_alerta: diasParaVencer <= 15 ? 'Renovación crítica' : 'Vencimiento próximo',
      };
    });

    // 4. Construcción final de la Entidad de Dominio
    return new AdminDashboardMetrics({
      kpis: {
        ticketsEnProgreso: raw.ticketsEnProgreso,
        citasProgramadasHoy: raw.citasProgramadasHoy,
        totalClientes: raw.totalClientes,
        equiposOperativos: raw.equiposOperativos,
      },
      incidenciasPorCliente,
      citasHoy,
      volumenRequerimientos: {
        resumen: {
          registrados: raw.volumen.registrados,
          resueltos: raw.volumen.resueltos,
          tasaCierrePrimerContacto: raw.volumen.registrados > 0 
            ? Number(((raw.volumen.resueltos / raw.volumen.registrados) * 100).toFixed(1)) 
            : 0,
        },
        historialSemanal: raw.volumen.historial,
      },
      alertasLicencias,
    });
  }

  // ---------- Dashboard Soporte Remoto ----------

  private static contextoEtiqueta(raw: SoporteColaTicketRaw): string | undefined {
    if (raw.estado === 'Reabierto') return 'Ticket reabierto';
    if (raw.estado === 'En_Espera_Repuesto') return 'Esperando repuesto';
    if (raw.es_software) return 'Software';
    return undefined;
  }

  public static toSoporteColaTicketItem(raw: SoporteColaTicketRaw): SoporteColaTicketItem {
    const { equipos } = raw;

    return {
      idTicket: raw.id_tickets,
      pin: raw.pin,
      asunto: raw.asunto,
      estado: (raw.estado ?? 'Pendiente') as SoporteTicketEstado,
      clienteNombre: equipos.clientes?.nombre_principal ?? 'Sin cliente',
      sucursalNombre: equipos.sucursales?.nombre_sucursal ?? 'Sin sucursal',
      equipoCodigo: equipos.nombre_equipo ?? equipos.num_serie ?? `EQ-${raw.id_equipo}`,
      equipoModelo: equipos.marca_modelo ?? equipos.tipo,
      createdAt: raw.created_at,
      updatedAt: raw.updated_at,
      contextoEtiqueta: DashboardMapper.contextoEtiqueta(raw),
    };
  }

  public static toSoporteDerivacionInSituItem(
    raw: SoporteDerivacionRaw,
  ): SoporteDerivacionInSituItem {
    const horaInicio = formatDbTime(raw.hora_inicio);

    return {
      idCita: raw.id_cita,
      idTicket: raw.id_ticket,
      pin: raw.tickets.pin,
      asunto: raw.tickets.asunto,
      sucursalNombre: raw.sucursales.nombre_sucursal,
      estadoTicket: (raw.tickets.estado ?? 'Pendiente') as SoporteTicketEstado,
      estadoCita: (raw.estado ?? 'Pendiente') as SoporteCitaEstado,
      tecnicoInSituNombre: `${raw.usuarios.nombre} ${raw.usuarios.apellido}`.trim(),
      fechaProgramada: formatDbDate(raw.fecha_programada),
      franjaHoraria: raw.hora_fin ? `${horaInicio} - ${formatDbTime(raw.hora_fin)}` : horaInicio,
      observaciones: raw.observaciones ?? undefined,
    };
  }

  private static countByLocalDay(dates: (Date | null)[]): Map<string, number> {
    const counts = new Map<string, number>();

    for (const date of dates) {
      if (!date) continue;
      const key = formatLocalDate(date);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    return counts;
  }

  public static toSoporteFlujoSemanal(raw: SoporteFlujoRaw, today = new Date()): SoporteFlujoSemanal {
    const asignadosPorDia = DashboardMapper.countByLocalDay(raw.asignadosAt);
    const cerradosPorDia = DashboardMapper.countByLocalDay(raw.cerradosAt);
    const primerDia = addDays(startOfDay(today), -(raw.days - 1));

    const dias = Array.from({ length: raw.days }, (_, i) => {
      const date = addDays(primerDia, i);
      const fecha = formatLocalDate(date);

      return {
        fecha,
        dia: getDiaAbreviado(date),
        asignados: asignadosPorDia.get(fecha) ?? 0,
        cerrados: cerradosPorDia.get(fecha) ?? 0,
      };
    });

    return {
      asignadosSemana: dias.reduce((total, d) => total + d.asignados, 0),
      cerradosSemana: dias.reduce((total, d) => total + d.cerrados, 0),
      derivadosInSituTotal: raw.derivadosInSituTotal,
      dias,
    };
  }

  // ---------- Dashboard Soporte Insitu ----------

  // Convierte una cita vigente (con su ticket, sucursal y equipo) en el ítem
  // que consume la agenda del front: fecha/franja vienen de las columnas @db.Date/@db.Time
  // (UTC, por eso formatDbDate/formatDbTime) y código/modelo del equipo tienen fallback.
  public static toSoporteInsituColaCitaItem(raw: SoporteInsituCitaRaw): SoporteInsituColaCitaItem {
    const horaInicio = formatDbTime(raw.hora_inicio);
    const equipo = raw.tickets.equipos;

    return {
      idCita: raw.id_cita,
      idTicket: raw.id_ticket,
      pin: raw.tickets.pin,
      asunto: raw.tickets.asunto,
      estadoTicket: (raw.tickets.estado ?? 'Pendiente') as SoporteTicketEstado,
      estadoCita: (raw.estado ?? 'Pendiente') as SoporteCitaEstado,
      fechaProgramada: formatDbDate(raw.fecha_programada),
      franjaHoraria: raw.hora_fin ? `${horaInicio} - ${formatDbTime(raw.hora_fin)}` : horaInicio,
      sucursalNombre: raw.sucursales.nombre_sucursal,
      sucursalDireccion: raw.sucursales.direccion,
      clienteNombre: raw.sucursales.clientes?.nombre_principal ?? 'Sin cliente',
      equipoCodigo: equipo.nombre_equipo ?? equipo.num_serie ?? `EQ-${equipo.id_equipo}`,
      equipoModelo: equipo.marca_modelo ?? equipo.tipo,
      observaciones: raw.observaciones ?? undefined,
    };
  }

  // Agrupa los timestamps de asignadas/completadas por día local y genera la serie
  // completa de la ventana (días sin actividad en 0) que usa el gráfico del front.
  public static toSoporteInsituFlujoSemanal(
    raw: SoporteInsituFlujoRaw,
    today = new Date(),
  ): SoporteInsituFlujoSemanal {
    const asignadasPorDia = DashboardMapper.countByLocalDay(raw.asignadasAt);
    const completadasPorDia = DashboardMapper.countByLocalDay(raw.completadasAt);
    const primerDia = addDays(startOfDay(today), -(raw.days - 1));

    const dias = Array.from({ length: raw.days }, (_, i) => {
      const date = addDays(primerDia, i);
      const fecha = formatLocalDate(date);

      return {
        fecha,
        dia: getDiaAbreviado(date),
        asignadas: asignadasPorDia.get(fecha) ?? 0,
        completadas: completadasPorDia.get(fecha) ?? 0,
      };
    });

    return {
      asignadasSemana: dias.reduce((total, d) => total + d.asignadas, 0),
      completadasSemana: dias.reduce((total, d) => total + d.completadas, 0),
      dias,
    };
  }
}
