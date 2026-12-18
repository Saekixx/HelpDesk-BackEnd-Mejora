// src/dashboard/infrastructure/adapters/persistence/dashboard-prisma.repository.ts
import { Injectable } from '@nestjs/common';
import { citas_soporte_estado, Prisma, tickets_estado } from '@prisma/client';
import { PrismaService } from '@/common/infrastructure/prisma/prisma.service';
import { DashboardRepositoryPort } from '../../../domain/ports/dashboard.repository.port';
import { DashboardFilterCriteria } from '../../../domain/criteria/dashboard-filter.criteria';
import { AdminDashboardMetrics } from '../../../domain/entities/admin-dashboard-metrics.entity';
import {
  ClienteAvisoImportante,
  ClienteTecnicoAsignado,
  ClienteTicketRecienteItem,
  ClienteTrabajadorKpis,
  ClienteVolumenTickets,
} from '../../../domain/entities/cliente-trabajador-dashboard.entity';
import {
  SoporteColaTicketItem,
  SoporteDerivacionInSituItem,
  SoporteFlujoSemanal,
  SoporteRemotoKpis,
} from '../../../domain/entities/soporte-remoto-dashboard.entity';
import { ClienteTrabajadorNotFoundException } from '../../../domain/exceptions/dashboard.exceptions';
import {
  SoporteInsituColaCitaItem,
  SoporteInsituFlujoSemanal,
  SoporteInsituKpis,
} from '../../../domain/entities/soporte-insitu-dashboard.entity';
import { DashboardMapper } from './mappers/dashboard.mapper';
import { ClienteTrabajadorMapper } from './mappers/cliente-trabajador.mapper';
import { addDays, startOfDay, startOfMonth, startOfWeek } from './helpers/dashboard-date.helpers';

// Tickets "en manos" del soporte remoto: excluye Pendiente (sin asignar),
// Derivado_InSitu (en manos de InSitu) y Cerrado. Es también el criterio de `enAtencion` del trabajador.
const ESTADOS_TICKET_ABIERTO: tickets_estado[] = [
  tickets_estado.Asignado,
  tickets_estado.En_Progreso,
  tickets_estado.Reabierto,
  tickets_estado.En_Espera_Repuesto,
];

// Citas InSitu aún vigentes (no finalizadas ni canceladas)
const ESTADOS_CITA_VIGENTE: citas_soporte_estado[] = [
  citas_soporte_estado.Pendiente,
  citas_soporte_estado.En_Camino,
  citas_soporte_estado.Reprogramada,
];

const MAX_DERIVACIONES_INSITU = 20;

// Estados que generan aviso al cliente trabajador (En_Progreso solo si tiene soporte asignado)
const ESTADOS_AVISO: tickets_estado[] = [
  tickets_estado.Derivado_InSitu,
  tickets_estado.En_Espera_Repuesto,
  tickets_estado.Reabierto,
];
const MAX_AVISOS_CLIENTE = 20;

const NOMBRE_USUARIO_SELECT = { nombre: true, apellido: true } as const;

// Cita más próxima (o única) aún vigente de un ticket, con técnico y sucursal
const citaVigenteSelect = {
  where: { estado: { in: ESTADOS_CITA_VIGENTE } },
  orderBy: [{ fecha_programada: 'asc' }, { hora_inicio: 'asc' }],
  take: 1,
  select: {
    id_cita: true,
    fecha_programada: true,
    hora_inicio: true,
    hora_fin: true,
    estado: true,
    observaciones: true,
    usuarios: { select: NOMBRE_USUARIO_SELECT },
    sucursales: { select: { nombre_sucursal: true } },
  },
} satisfies Prisma.tickets$citas_soporteArgs;

@Injectable()
export class DashboardPrismaRepository implements DashboardRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async getAdminMetrics(
    filters: DashboardFilterCriteria,
  ): Promise<AdminDashboardMetrics> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const startDate = filters.startDate ? startOfDay(filters.startDate) : undefined;
    const endDate = filters.endDate ? startOfDay(addDays(filters.endDate, 1)) : undefined;

    // Filtro de cliente para tickets (a través de equipos)
    const equipoClienteFilter = filters.id_cliente
      ? { equipos: { id_cliente: filters.id_cliente } }
      : {};

    // Filtro de fechas para tickets (por updated_at)
    const ticketDateFilter = startDate || endDate
      ? {
          ...(startDate && { updated_at: { gte: startDate } }),
          ...(endDate && { updated_at: { lt: endDate } }),
        }
      : {};

    // 1. Tarjetas KPI Principales
    const ticketsEnProgreso = await this.prisma.tickets.count({
      where: {
        estado: tickets_estado.En_Progreso,
        ...equipoClienteFilter,
        ...ticketDateFilter,
      },
    });

    const citasProgramadasHoy = await this.prisma.citas_soporte.count({
      where: {
        fecha_programada: {
          gte: today,
          lt: tomorrow,
        },
        estado: citas_soporte_estado.Pendiente,
        ...(filters.id_cliente
          ? { tickets: { equipos: { id_cliente: filters.id_cliente } } }
          : {}),
      },
    });

    // Total Clientes y desglose por tipo (JURIDICA / NATURAL)
    const totalClientesCount = filters.id_cliente
      ? 1
      : await this.prisma.clientes.count();
    const juridicasCount = filters.id_cliente
      ? await this.prisma.clientes.count({
          where: { id_cliente: filters.id_cliente, tipo_cliente: 'JURIDICA' },
        })
      : await this.prisma.clientes.count({
          where: { tipo_cliente: 'JURIDICA' },
        });
    const naturalesCount = filters.id_cliente
      ? await this.prisma.clientes.count({
          where: { id_cliente: filters.id_cliente, tipo_cliente: 'NATURAL' },
        })
      : await this.prisma.clientes.count({
          where: { tipo_cliente: 'NATURAL' },
        });

    // Equipos Operativos vs Total Equipos
    const totalEquipos = filters.id_cliente
      ? await this.prisma.equipos.count({
          where: { id_cliente: filters.id_cliente },
        })
      : await this.prisma.equipos.count();
    const equiposOperativos = filters.id_cliente
      ? await this.prisma.equipos.count({
          where: { id_cliente: filters.id_cliente, is_active: true },
        })
      : await this.prisma.equipos.count({
          where: { is_active: true },
        });

    // 2. Incidencias por Cliente (Top 5 con más tickets)
    const ticketsPorClienteRaw = await this.prisma.tickets.groupBy({
      by: ['id_equipo'],
      _count: { id_tickets: true },
      where: {
        ...equipoClienteFilter,
        ...ticketDateFilter,
      },
    });

    const equiposConCliente = await this.prisma.equipos.findMany({
      select: {
        id_equipo: true,
        clientes: {
          select: { id_cliente: true, nombre_principal: true },
        },
      },
      ...(filters.id_cliente && {
        where: { id_cliente: filters.id_cliente },
      }),
    });

    const clienteMap = new Map<number, { nombre: string; count: number }>();

    for (const t of ticketsPorClienteRaw) {
      const equipo = equiposConCliente.find((e) => e.id_equipo === t.id_equipo);
      if (equipo && equipo.clientes) {
        const clienteId = equipo.clientes.id_cliente;
        const nombreEmpresa =
          equipo.clientes.nombre_principal ?? 'Empresa Cliente';
        const current = clienteMap.get(clienteId) ?? {
          nombre: nombreEmpresa,
          count: 0,
        };
        clienteMap.set(clienteId, {
          nombre: nombreEmpresa,
          count: current.count + t._count.id_tickets,
        });
      }
    }

    const incidenciasPorCliente = Array.from(clienteMap.entries())
      .map(([id_cliente, data]) => ({
        id_cliente,
        nombre_cliente: data.nombre,
        _count: { tickets: data.count },
      }))
      .sort((a, b) => b._count.tickets - a._count.tickets)
      .slice(0, 5);

    // 3. Citas Programadas para Hoy (Lista lateral)
    const citasHoy = await this.prisma.citas_soporte.findMany({
      where: {
        fecha_programada: {
          gte: today,
          lt: tomorrow,
        },
        ...(filters.id_cliente
          ? { tickets: { equipos: { id_cliente: filters.id_cliente } } }
          : {}),
      },
      include: {
        usuarios: true,
        sucursales: {
          include: {
            clientes: true,
          },
        },
        tickets: {
          select: {
            asunto: true,
          },
        },
      },
      orderBy: { hora_inicio: 'asc' },
    });

    // 4. Volumen de Requerimientos (Tickets Registrados vs Resueltos) y Historial Real de 7 días
    const totalRegistrados = await this.prisma.tickets.count({
      where: {
        ...equipoClienteFilter,
        ...(startDate && { created_at: { gte: startDate } }),
        ...(endDate && { created_at: { lt: endDate } }),
      },
    });
    const totalResueltos = await this.prisma.tickets.count({
      where: {
        estado: tickets_estado.Cerrado,
        ...equipoClienteFilter,
        ...ticketDateFilter,
        ...(startDate && { created_at: { gte: startDate } }),
        ...(endDate && { created_at: { lt: endDate } }),
      },
    });

    // Cálculo dinámico de los últimos 7 días reales para el gráfico de líneas
    const diasNombres = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const historialSemanal = [];

    for (let i = 6; i >= 0; i--) {
      const startDay = new Date();
      startDay.setDate(today.getDate() - i);
      startDay.setHours(0, 0, 0, 0);

      const endDay = new Date(startDay);
      endDay.setDate(startDay.getDate() + 1);

      // Conteo real de tickets creados en este día
      const creadosDia = await this.prisma.tickets.count({
        where: {
          ...equipoClienteFilter,
          created_at: {
            gte: startDay,
            lt: endDay,
          },
        },
      });

      // Conteo real de tickets resueltos/cerrados en este día
      const resueltosDia = await this.prisma.tickets.count({
        where: {
          ...equipoClienteFilter,
          estado: tickets_estado.Cerrado,
          updated_at: {
            gte: startDay,
            lt: endDay,
          },
        },
      });

      const nombreDia = diasNombres[startDay.getDay()];
      historialSemanal.push({
        dia: nombreDia,
        creados: creadosDia,
        resueltos: resueltosDia,
      });
    }

    // 5. Alertas de Software y Licencias próximas a vencer (< 30 días)
    const fechaLimiteAlerta = new Date();
    fechaLimiteAlerta.setDate(fechaLimiteAlerta.getDate() + 30);

    const alertasLicencias = await this.prisma.software.findMany({
      where: {
        fecha_caducidad: {
          lte: fechaLimiteAlerta,
          gte: today,
        },
        ...(filters.id_cliente && { id_cliente: filters.id_cliente }),
      },
      include: {
        _count: {
          select: { software_equipos: true },
        },
      },
      take: 4,
      orderBy: { fecha_caducidad: 'asc' },
    });

    // 6. Ensamblaje y retorno a través del Mapper
    return DashboardMapper.toDomain({
      ticketsEnProgreso,
      citasProgramadasHoy,
      totalClientes: {
        total: totalClientesCount,
        juridicas: juridicasCount,
        naturales: naturalesCount,
      },
      equiposOperativos: {
        operativos: equiposOperativos,
        total: totalEquipos,
      },
      incidenciasPorCliente,
      citasHoy,
      volumen: {
        registrados: totalRegistrados,
        resueltos: totalResueltos,
        historial: historialSemanal,
      },
      alertasLicencias,
    });
  }

  async getSoporteRemotoKpis(idSoporte: number): Promise<SoporteRemotoKpis> {
    const inicioSemana = startOfWeek(new Date());

    const [ticketsAbiertos, enEspera, derivadosEstaSemana] = await Promise.all([
      this.prisma.tickets.count({
        where: { id_soporte: idSoporte, estado: { in: ESTADOS_TICKET_ABIERTO } },
      }),
      this.prisma.tickets.count({
        where: { id_soporte: idSoporte, estado: tickets_estado.En_Espera_Repuesto },
      }),
      // La derivación conserva el id_soporte remoto: se cuenta por citas creadas esta semana
      this.prisma.tickets.count({
        where: {
          id_soporte: idSoporte,
          citas_soporte: { some: { created_at: { gte: inicioSemana } } },
        },
      }),
    ]);

    return { ticketsAbiertos, enEspera, derivadosEstaSemana };
  }

  async getSoporteColaTrabajo(idSoporte: number, limit: number): Promise<SoporteColaTicketItem[]> {
    const tickets = await this.prisma.tickets.findMany({
      where: { id_soporte: idSoporte, estado: { in: ESTADOS_TICKET_ABIERTO } },
      orderBy: { created_at: 'asc' },
      take: limit,
      select: {
        id_tickets: true,
        pin: true,
        asunto: true,
        estado: true,
        es_software: true,
        id_equipo: true,
        created_at: true,
        updated_at: true,
        equipos: {
          select: {
            nombre_equipo: true,
            num_serie: true,
            marca_modelo: true,
            tipo: true,
            clientes: { select: { nombre_principal: true } },
            sucursales: { select: { nombre_sucursal: true } },
          },
        },
      },
    });

    return tickets.map((ticket) => DashboardMapper.toSoporteColaTicketItem(ticket));
  }

  async getSoporteDerivacionesInSitu(idSoporte: number): Promise<SoporteDerivacionInSituItem[]> {
    const citas = await this.prisma.citas_soporte.findMany({
      where: {
        estado: { in: ESTADOS_CITA_VIGENTE },
        tickets: { id_soporte: idSoporte },
      },
      orderBy: [{ fecha_programada: 'asc' }, { hora_inicio: 'asc' }],
      take: MAX_DERIVACIONES_INSITU,
      select: {
        id_cita: true,
        id_ticket: true,
        fecha_programada: true,
        hora_inicio: true,
        hora_fin: true,
        estado: true,
        observaciones: true,
        tickets: { select: { pin: true, asunto: true, estado: true } },
        sucursales: { select: { nombre_sucursal: true } },
        usuarios: { select: { nombre: true, apellido: true } },
      },
    });

    return citas.map((cita) => DashboardMapper.toSoporteDerivacionInSituItem(cita));
  }

  async getSoporteFlujoTickets(idSoporte: number, days: number): Promise<SoporteFlujoSemanal> {
    const inicioVentana = startOfDay(addDays(new Date(), -(days - 1)));

    // Una consulta por métrica y agrupación por día en memoria (evita 2 × N counts)
    const [asignados, cerrados, derivadosInSituTotal] = await Promise.all([
      // No existe fecha de asignación: created_at es la referencia (la asignación es inmediata/automática)
      this.prisma.tickets.findMany({
        where: { id_soporte: idSoporte, created_at: { gte: inicioVentana } },
        select: { created_at: true },
      }),
      this.prisma.tickets.findMany({
        where: {
          id_soporte: idSoporte,
          estado: tickets_estado.Cerrado,
          updated_at: { gte: inicioVentana },
        },
        select: { updated_at: true },
      }),
      this.prisma.tickets.count({
        where: {
          id_soporte: idSoporte,
          citas_soporte: { some: { created_at: { gte: inicioVentana } } },
        },
      }),
    ]);

    return DashboardMapper.toSoporteFlujoSemanal({
      days,
      asignadosAt: asignados.map((t) => t.created_at),
      cerradosAt: cerrados.map((t) => t.updated_at),
      derivadosInSituTotal,
    });
  }

  // --- Dashboard Cliente Trabajador ---

  async getClienteTrabajadorKpis(idTrabajador: number): Promise<ClienteTrabajadorKpis> {
    const inicioSemana = startOfWeek(new Date());

    const [trabajador, conteos, cerradosEstaSemana] = await Promise.all([
      this.prisma.usuarios.findUnique({
        where: { id_usuario: idTrabajador },
        select: {
          ...NOMBRE_USUARIO_SELECT,
          clientes: { select: { nombre_principal: true } },
          sucursales: { select: { nombre_sucursal: true } },
          area: { select: { nombre_area: true } },
        },
      }),
      this.prisma.tickets.groupBy({
        by: ['estado'],
        where: { id_trabajador: idTrabajador },
        _count: { _all: true },
      }),
      this.prisma.tickets.count({
        where: {
          id_trabajador: idTrabajador,
          estado: tickets_estado.Cerrado,
          updated_at: { gte: inicioSemana },
        },
      }),
    ]);

    if (!trabajador) throw new ClienteTrabajadorNotFoundException();

    const contar = (...estados: tickets_estado[]): number =>
      conteos
        .filter((c) => c.estado && estados.includes(c.estado))
        .reduce((total, c) => total + c._count._all, 0);

    return ClienteTrabajadorMapper.toKpis(trabajador, {
      pendientesAsignacion: contar(tickets_estado.Pendiente),
      enAtencion: contar(...ESTADOS_TICKET_ABIERTO),
      visitaTecnicaEnEspera: contar(tickets_estado.Derivado_InSitu),
      cerradosTotal: contar(tickets_estado.Cerrado),
      cerradosEstaSemana,
    });
  }

  async getClienteTrabajadorTicketsRecientes(
    idTrabajador: number,
    limit: number,
  ): Promise<ClienteTicketRecienteItem[]> {
    const tickets = await this.prisma.tickets.findMany({
      where: { id_trabajador: idTrabajador },
      orderBy: [{ updated_at: 'desc' }, { created_at: 'desc' }],
      take: limit,
      select: {
        id_tickets: true,
        pin: true,
        asunto: true,
        estado: true,
        id_equipo: true,
        created_at: true,
        updated_at: true,
        equipos: {
          select: {
            nombre_equipo: true,
            num_serie: true,
            marca_modelo: true,
            tipo: true,
            sucursales: { select: { nombre_sucursal: true } },
          },
        },
        usuarios_tickets_id_soporteTousuarios: { select: NOMBRE_USUARIO_SELECT },
        // Técnico In Situ de la cita más reciente que no se canceló (incluye las ya completadas)
        citas_soporte: {
          where: { estado: { not: citas_soporte_estado.Cancelada } },
          orderBy: [{ fecha_programada: 'desc' }, { hora_inicio: 'desc' }],
          take: 1,
          select: { usuarios: { select: NOMBRE_USUARIO_SELECT } },
        },
      },
    });

    return tickets.map((ticket) => ClienteTrabajadorMapper.toTicketReciente(ticket));
  }

  async getClienteTrabajadorTecnicoAsignado(
    idTrabajador: number,
  ): Promise<ClienteTecnicoAsignado | null> {
    const ticket = await this.prisma.tickets.findFirst({
      where: {
        id_trabajador: idTrabajador,
        id_soporte: { not: null },
        estado: { not: tickets_estado.Cerrado },
      },
      orderBy: [{ updated_at: 'desc' }, { created_at: 'desc' }],
      select: {
        pin: true,
        asunto: true,
        estado: true,
        usuarios_tickets_id_soporteTousuarios: {
          select: {
            ...NOMBRE_USUARIO_SELECT,
            id_usuario: true,
            correo: true,
            telefono: true,
          },
        },
        citas_soporte: citaVigenteSelect,
      },
    });

    return ticket ? ClienteTrabajadorMapper.toTecnicoAsignado(ticket) : null;
  }

  async getClienteTrabajadorVolumenTickets(
    idTrabajador: number,
    days: number,
  ): Promise<ClienteVolumenTickets> {
    const ahora = new Date();
    const inicioVentana = startOfDay(addDays(ahora, -(days - 1)));

    // Una consulta para la serie diaria (se agrupa por día en memoria) y un count por resumen
    const [creados, registradosMes, enAtencionActiva, cerradosTotal] = await Promise.all([
      this.prisma.tickets.findMany({
        where: { id_trabajador: idTrabajador, created_at: { gte: inicioVentana } },
        select: { created_at: true },
      }),
      this.prisma.tickets.count({
        where: { id_trabajador: idTrabajador, created_at: { gte: startOfMonth(ahora) } },
      }),
      this.prisma.tickets.count({
        where: { id_trabajador: idTrabajador, estado: { in: ESTADOS_TICKET_ABIERTO } },
      }),
      this.prisma.tickets.count({
        where: { id_trabajador: idTrabajador, estado: tickets_estado.Cerrado },
      }),
    ]);

    return ClienteTrabajadorMapper.toVolumenTickets(
      {
        days,
        creadosAt: creados.map((t) => t.created_at),
        registradosMes,
        enAtencionActiva,
        cerradosTotal,
      },
      ahora,
    );
  }

  async getClienteTrabajadorAvisos(idTrabajador: number): Promise<ClienteAvisoImportante[]> {
    const tickets = await this.prisma.tickets.findMany({
      where: {
        id_trabajador: idTrabajador,
        OR: [
          { estado: { in: ESTADOS_AVISO } },
          { estado: tickets_estado.En_Progreso, id_soporte: { not: null } },
        ],
      },
      orderBy: { updated_at: 'desc' },
      take: MAX_AVISOS_CLIENTE,
      select: {
        id_tickets: true,
        pin: true,
        asunto: true,
        estado: true,
        updated_at: true,
        usuarios_tickets_id_soporteTousuarios: { select: NOMBRE_USUARIO_SELECT },
        citas_soporte: citaVigenteSelect,
      },
    });

    return ClienteTrabajadorMapper.toAvisos(tickets);
  }

  // --- Dashboard Soporte Insitu ---

  // KPIs del insitu: 3 counts en paralelo sobre `citas_soporte` del técnico.
  // - citasHoy: vigentes programadas para hoy (fecha_programada entre hoy y mañana).
  // - enCamino: las que tiene en curso ahora (sin filtro de fecha, como ticketsAbiertos en el remoto).
  // - completadasEstaSemana: completadas desde el lunes local (se imputan por updated_at).
  async getSoporteInsituKpis(idTecnico: number): Promise<SoporteInsituKpis> {
    const hoy = startOfDay(new Date());
    const manana = addDays(hoy, 1);
    const inicioSemana = startOfWeek(new Date());

    const [citasHoy, enCamino, completadasEstaSemana] = await Promise.all([
      this.prisma.citas_soporte.count({
        where: {
          id_tecnico: idTecnico,
          fecha_programada: { gte: hoy, lt: manana },
          estado: { in: ESTADOS_CITA_VIGENTE },
        },
      }),
      this.prisma.citas_soporte.count({
        where: { id_tecnico: idTecnico, estado: citas_soporte_estado.En_Camino },
      }),
      this.prisma.citas_soporte.count({
        where: {
          id_tecnico: idTecnico,
          estado: citas_soporte_estado.Completada,
          updated_at: { gte: inicioSemana },
        },
      }),
    ]);

    return { citasHoy, enCamino, completadasEstaSemana };
  }

  // Cola/agenda del insitu: sus citas vigentes ordenadas por fecha y hora de visita
  // (las vencidas sin cerrar salen primero). El select trae solo lo que el front pinta
  // en la agenda; el resto (tipo de visita, etc.) se pide al detalle de la cita.
  async getSoporteInsituColaTrabajo(
    idTecnico: number,
    limit: number,
  ): Promise<SoporteInsituColaCitaItem[]> {
    const citas = await this.prisma.citas_soporte.findMany({
      where: {
        id_tecnico: idTecnico,
        estado: { in: ESTADOS_CITA_VIGENTE },
      },
      orderBy: [{ fecha_programada: 'asc' }, { hora_inicio: 'asc' }],
      take: limit,
      select: {
        id_cita: true,
        id_ticket: true,
        fecha_programada: true,
        hora_inicio: true,
        hora_fin: true,
        estado: true,
        observaciones: true,
        tickets: {
          select: {
            pin: true,
            asunto: true,
            estado: true,
            equipos: {
              select: {
                id_equipo: true,
                nombre_equipo: true,
                num_serie: true,
                marca_modelo: true,
                tipo: true,
              },
            },
          },
        },
        sucursales: {
          select: {
            nombre_sucursal: true,
            direccion: true,
            clientes: { select: { nombre_principal: true } },
          },
        },
      },
    });

    return citas.map((cita) => DashboardMapper.toSoporteInsituColaCitaItem(cita));
  }

  // Flujo del insitu: trae los timestamps crudos de asignadas/completadas de la ventana
  // y el mapper los agrupa por día (una consulta por métrica, igual que en el remoto).
  async getSoporteInsituFlujoCitas(
    idTecnico: number,
    days: number,
  ): Promise<SoporteInsituFlujoSemanal> {
    const inicioVentana = startOfDay(addDays(new Date(), -(days - 1)));

    // Una consulta por métrica y agrupación por día en memoria (evita 2 × N counts)
    const [asignadas, completadas] = await Promise.all([
      // La cita se crea en la derivación: created_at marca cuándo se le asignó la visita
      this.prisma.citas_soporte.findMany({
        where: { id_tecnico: idTecnico, created_at: { gte: inicioVentana } },
        select: { created_at: true },
      }),
      this.prisma.citas_soporte.findMany({
        where: {
          id_tecnico: idTecnico,
          estado: citas_soporte_estado.Completada,
          updated_at: { gte: inicioVentana },
        },
        select: { updated_at: true },
      }),
    ]);

    return DashboardMapper.toSoporteInsituFlujoSemanal({
      days,
      asignadasAt: asignadas.map((c) => c.created_at),
      completadasAt: completadas.map((c) => c.updated_at),
    });
  }
}
