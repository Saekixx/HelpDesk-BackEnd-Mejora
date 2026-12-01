import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';

// Configuración base. Todas las rutas existen en el código actual del backend.
const BASE_URL = (__ENV.BASE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');
const JSON_HEADERS = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
};

const ADMIN_EMAIL = __ENV.K6_ADMIN_EMAIL || '';
const ADMIN_PASSWORD = __ENV.K6_ADMIN_PASSWORD || '';
const ADMIN_TOKEN = __ENV.K6_ADMIN_TOKEN || '';

const WORKER_EMAIL = __ENV.K6_WORKER_EMAIL || '';
const WORKER_PASSWORD = __ENV.K6_WORKER_PASSWORD || '';
const WORKER_TOKEN = __ENV.K6_WORKER_TOKEN || '';

const RUN_LOGIN = envFlag('K6_RUN_LOGIN', true);
const CREATE_TICKETS = envFlag('K6_CREATE_TICKETS', true);
const TOUCH_LOCKS = envFlag('K6_TOUCH_LOCKS', true);
const ASSIGN_SUPPORT = envFlag('K6_ASSIGN_SUPPORT', false);
const THINK_TIME = Math.max(0, Number(__ENV.K6_THINK_TIME || 0.1) || 0);

const RAMP_VUS = positiveInt(__ENV.K6_RAMP_VUS, 5);
const PEAK_VUS = positiveInt(__ENV.K6_PEAK_VUS, 15);
const RAMP_DURATION = __ENV.K6_RAMP_DURATION || '30s';
const SUSTAINED_DURATION = __ENV.K6_SUSTAINED_DURATION || '1m';
const PEAK_DURATION = __ENV.K6_PEAK_DURATION || '30s';
const RAMP_DOWN_DURATION = __ENV.K6_RAMP_DOWN_DURATION || '30s';

const SUMMARY_PATH = __ENV.K6_SUMMARY_PATH || 'perf-tests/k6-summary.json';
const FRANJAS_VALIDAS = ['09:00 - 12:00', '12:00 - 15:00', '15:00 - 18:00'];

// Métricas propias. http_req_failed de k6 cuenta los 400 esperados de soft-lock;
// unexpected_http_errors los excluye para no ensuciar el umbral.
const unexpectedErrors = new Rate('unexpected_http_errors');
const loginDuration = new Trend('login_duration_ms', true);
const createdTickets = new Counter('created_tickets');
const lockConflicts = new Counter('lock_conflicts');

export const options = {
  scenarios: {
    helpdesk_stress: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: RAMP_DURATION, target: RAMP_VUS }, // ramp-up
        { duration: SUSTAINED_DURATION, target: RAMP_VUS }, // carga sostenida
        { duration: PEAK_DURATION, target: PEAK_VUS }, // pico de estrés
        { duration: RAMP_DOWN_DURATION, target: 0 }, // bajada
      ],
      gracefulRampDown: '10s',
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    unexpected_http_errors: ['rate<0.01'],
  },
  tags: {
    project: 'helpdesk-backend',
    suite: 'stress-test',
  },
};

export function setup() {
  if (RUN_LOGIN && (!ADMIN_EMAIL || !ADMIN_PASSWORD)) {
    throw new Error(
      'K6_RUN_LOGIN=true requiere K6_ADMIN_EMAIL y K6_ADMIN_PASSWORD. ' +
        'Si solo tienes un JWT, define K6_ADMIN_TOKEN y K6_RUN_LOGIN=false.',
    );
  }

  const adminToken = resolveToken(
    ADMIN_TOKEN,
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
    'admin',
    true,
    'setup',
  );

  const workerToken = resolveToken(
    WORKER_TOKEN,
    WORKER_EMAIL,
    WORKER_PASSWORD,
    'worker',
    CREATE_TICKETS,
    'setup',
  );

  const ids = {
    adminToken: adminToken,
    workerToken: workerToken,
    workerId: envNumber('K6_WORKER_ID') || findWorkerId(adminToken, WORKER_EMAIL),
    ticketId: envNumber('K6_TICKET_ID'),
    equipoId: envNumber('K6_EQUIPO_ID'),
    sucursalId: envNumber('K6_SUCURSAL_ID'),
    tecnicoId: envNumber('K6_TECNICO_ID'),
    fecha: __ENV.K6_FECHA || new Date().toISOString().slice(0, 10),
    franja: FRANJAS_VALIDAS.indexOf(__ENV.K6_FRANJA) >= 0
      ? __ENV.K6_FRANJA
      : FRANJAS_VALIDAS[0],
  };

  if (!ids.sucursalId) {
    const res = request('GET', '/sucursales?' + qs({ page: 1, limit: 10 }), {
      token: adminToken,
      endpoint: '/sucursales',
      phase: 'setup',
    });
    ids.sucursalId = extractId(collection(dataOf(res))[0], [
      'id_sucursal',
      'id',
    ]);
  }

  if (!ids.tecnicoId) {
    const res = request(
      'GET',
      '/usuario/options?' + qs({ rol: 'SOPORTE_TECNICO' }),
      { token: adminToken, endpoint: '/usuario/options', phase: 'setup' },
    );
    ids.tecnicoId = extractId(
      collection(dataOf(res)).filter(function (u) {
        return extractId(u, ['id_usuario', 'id']);
      })[0],
      ['id_usuario', 'id'],
    );
  }

  if (!ids.equipoId && ids.workerId) {
    const res = request(
      'GET',
      '/equipos?' + qs({ asignacion: 'Asignados', page: 1, limit: 100 }),
      { token: adminToken, endpoint: '/equipos', phase: 'setup' },
    );
    const equipos = collection(dataOf(res));
    const propio = equipos.filter(function (e) {
      return extractId(e, ['id_trabajador']) === ids.workerId;
    })[0];
    ids.equipoId = extractId(propio || equipos[0], ['id_equipo', 'id']);
  }

  if (!ids.ticketId) {
    const res = request('GET', '/ticket?' + qs({ page: 1, limit: 1 }), {
      token: adminToken,
      endpoint: '/ticket',
      phase: 'setup',
    });
    ids.ticketId = extractId(collection(dataOf(res))[0], ['id_tickets', 'id']);
  }

  if (CREATE_TICKETS && (!ids.workerToken || !ids.equipoId)) {
    throw new Error(
      'POST /ticket necesita un CLIENTE_TRABAJADOR con un equipo asignado. ' +
        'Define K6_WORKER_TOKEN/K6_WORKER_EMAIL+K6_WORKER_PASSWORD y K6_EQUIPO_ID, ' +
        'o desactiva la creación con K6_CREATE_TICKETS=false.',
    );
  }

  if (TOUCH_LOCKS && (!ids.tecnicoId || !ids.sucursalId)) {
    throw new Error(
      'Los soft-lock necesitan K6_TECNICO_ID y K6_SUCURSAL_ID, o un admin ' +
        'con permisos para /usuario/options y /sucursales. ' +
        'Desactívalos con K6_TOUCH_LOCKS=false.',
    );
  }

  return ids;
}

export default function (data) {
  // La data de setup se clona para que cada VU pueda refrescar sus tokens.
  const ctx = JSON.parse(JSON.stringify(data));

  refreshTokens(ctx);

  group('ticket_queries', function () {
    const list = request('GET', '/ticket?' + qs({ page: 1, limit: 10, estado: 'Pendiente' }), {
      token: ctx.adminToken,
      endpoint: '/ticket',
    });
    check(list, {
      'GET /ticket 200': function (r) {
        return r.status === 200;
      },
      'GET /ticket devuelve data[]': function (r) {
        const d = dataOf(r);
        return Boolean(d && Array.isArray(d.data));
      },
    });

    if (ctx.ticketId) {
      const detail = request('GET', '/ticket/' + ctx.ticketId, {
        token: ctx.adminToken,
        endpoint: '/ticket/:id',
      });
      check(detail, {
        'GET /ticket/:id 200': function (r) {
          return r.status === 200;
        },
      });
    }
  });

  group('equipos_inventory', function () {
    const list = request('GET', '/equipos?' + qs({ page: 1, limit: 10, estado: 'Activo' }), {
      token: ctx.adminToken,
      endpoint: '/equipos',
    });
    check(list, {
      'GET /equipos 200': function (r) {
        return r.status === 200;
      },
      'GET /equipos devuelve data[]': function (r) {
        const d = dataOf(r);
        return Boolean(d && Array.isArray(d.data));
      },
    });

    const options = request('GET', '/equipos/options', {
      token: ctx.adminToken,
      endpoint: '/equipos/options',
    });
    check(options, {
      'GET /equipos/options 200': function (r) {
        return r.status === 200;
      },
    });

    const stats = request('GET', '/equipos/estadisticas', {
      token: ctx.adminToken,
      endpoint: '/equipos/estadisticas',
    });
    check(stats, {
      'GET /equipos/estadisticas 200': function (r) {
        return r.status === 200;
      },
    });

    if (ctx.equipoId) {
      const detail = request('GET', '/equipos/' + ctx.equipoId, {
        token: ctx.adminToken,
        endpoint: '/equipos/:id',
      });
      check(detail, {
        'GET /equipos/:id 200': function (r) {
          return r.status === 200;
        },
      });
    }
  });

  if (CREATE_TICKETS) {
    group('ticket_create_manage', function () {
      const created = request('POST', '/ticket', {
        token: ctx.workerToken,
        endpoint: '/ticket',
        body: {
          asunto: 'k6 stress ' + __VU + '-' + __ITER + '-' + Date.now(),
          detalle:
            'Incidencia generada por la suite k6 en entorno de prueba. No usar en producción.',
          equipoId: ctx.equipoId,
          esSoftware: false,
        },
      });
      const createdOk = check(created, {
        'POST /ticket 201': function (r) {
          return r.status === 201 || r.status === 200;
        },
      });
      const ticketId = createdOk
        ? extractId(dataOf(created), ['id_tickets', 'id'])
        : null;

      if (ticketId) {
        createdTickets.add(1);

        const closed = request('PATCH', '/ticket/' + ticketId + '/close', {
          token: ctx.workerToken,
          endpoint: '/ticket/:id/close',
          body: { reporte_cierre: 'Cierre automático de prueba k6.' },
        });
        check(closed, {
          'PATCH /ticket/:id/close 200': function (r) {
            return r.status === 200;
          },
        });

        const reopened = request('PATCH', '/ticket/' + ticketId + '/reopen', {
          token: ctx.workerToken,
          endpoint: '/ticket/:id/reopen',
          body: { motivo_reapertura: 'Reapertura automática de prueba k6.' },
        });
        check(reopened, {
          'PATCH /ticket/:id/reopen 200': function (r) {
            return r.status === 200;
          },
        });

        if (ASSIGN_SUPPORT && ctx.tecnicoId) {
          const assigned = request(
            'PATCH',
            '/ticket/' + ticketId + '/assign-support',
            {
              token: ctx.workerToken,
              endpoint: '/ticket/:id/assign-support',
              body: ctx.tecnicoId,
            },
          );
          check(assigned, {
            'PATCH /ticket/:id/assign-support 200': function (r) {
              return r.status === 200;
            },
          });
        }
      }
    });
  }

  if (TOUCH_LOCKS) {
    group('concurrency_locks', function () {
      const availability = request(
        'GET',
        '/soft-lock/disponibilidad?' +
          qs({
            id_tecnico: ctx.tecnicoId,
            fecha: ctx.fecha,
            id_sucursal: ctx.sucursalId,
          }),
        { token: ctx.adminToken, endpoint: '/soft-lock/disponibilidad' },
      );
      check(availability, {
        'GET /soft-lock/disponibilidad 200': function (r) {
          return r.status === 200;
        },
        'GET /soft-lock/disponibilidad devuelve 3 franjas': function (r) {
          const d = dataOf(r);
          return Boolean(Array.isArray(d) && d.length === 3);
        },
      });

      const lock = request('POST', '/soft-lock', {
        token: ctx.adminToken,
        endpoint: '/soft-lock',
        body: {
          id_tecnico: ctx.tecnicoId,
          fecha: ctx.fecha,
          franja: ctx.franja,
        },
      });
      if (isExpectedLockConflict(lock)) {
        lockConflicts.add(1);
      }
      check(lock, {
        'POST /soft-lock creado o conflicto esperado': function (r) {
          return r.status === 201 || r.status === 200 || isExpectedLockConflict(r);
        },
      });

      const citas = request(
        'GET',
        '/citas-soporte?' + qs({ estado: 'Pendiente', page: 1, limit: 10 }),
        { token: ctx.adminToken, endpoint: '/citas-soporte' },
      );
      check(citas, {
        'GET /citas-soporte 200': function (r) {
          return r.status === 200;
        },
      });
    });
  }

  sleep(THINK_TIME);
}

export function handleSummary(data) {
  const metrics = data.metrics || {};
  const duration = metrics.http_req_duration && metrics.http_req_duration.values;
  const failed = metrics.http_req_failed && metrics.http_req_failed.values;
  const unexpected = metrics.unexpected_http_errors && metrics.unexpected_http_errors.values;
  const login = metrics.login_duration_ms && metrics.login_duration_ms.values;
  const tickets = metrics.created_tickets && metrics.created_tickets.values;
  const conflicts = metrics.lock_conflicts && metrics.lock_conflicts.values;

  const summary = {
    generatedAt: new Date().toISOString(),
    baseUrl: BASE_URL,
    scenario: 'ramp-up -> sustained -> stress peak -> ramp-down',
    http_req_duration: duration,
    http_req_failed: failed,
    unexpected_http_errors: unexpected,
    login_duration_ms: login,
    created_tickets: tickets,
    lock_conflicts: conflicts,
  };

  const lines = [
    '',
    '=== Resumen k6: helpdesk-backend ===',
    'BASE_URL: ' + BASE_URL,
    'p95 http_req_duration: ' +
      (duration ? duration['p(95)'] + ' ms' : 'n/d'),
    'http_req_failed rate: ' + (failed ? failed.rate : 'n/d'),
    'unexpected_http_errors rate: ' + (unexpected ? unexpected.rate : 'n/d'),
    'login p95: ' + (login ? login['p(95)'] + ' ms' : 'n/d'),
    'created_tickets: ' + (tickets ? tickets.count : 0),
    'lock_conflicts: ' + (conflicts ? conflicts.count : 0),
    'JSON: ' + SUMMARY_PATH,
    '',
  ];

  const output = {};
  output.stdout = lines.join('\n');
  output[SUMMARY_PATH] = JSON.stringify(summary, null, 2);
  return output;
}

function envFlag(name, fallback) {
  const raw = __ENV[name];
  if (raw === undefined || raw === null || raw === '') {
    return fallback;
  }
  return ['0', 'false', 'no', 'off'].indexOf(String(raw).toLowerCase()) === -1;
}

function positiveInt(raw, fallback) {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.trunc(n) : fallback;
}

function envNumber(name) {
  const raw = __ENV[name];
  if (raw === undefined || raw === null || raw === '') {
    return null;
  }
  const n = Number(raw);
  return Number.isFinite(n) ? Math.trunc(n) : null;
}

function qs(params) {
  const parts = [];
  Object.keys(params).forEach(function (key) {
    const value = params[key];
    if (value !== undefined && value !== null && value !== '') {
      parts.push(encodeURIComponent(key) + '=' + encodeURIComponent(value));
    }
  });
  return parts.join('&');
}

function request(method, path, opts) {
  const options = opts || {};
  const params = {
    headers: Object.assign({}, JSON_HEADERS),
    tags: Object.assign(
      {
        endpoint: options.endpoint || path.split('?')[0],
        phase: options.phase || 'iteration',
      },
      options.tags || {},
    ),
  };

  if (options.token) {
    params.headers.Authorization = 'Bearer ' + options.token;
  }

  const body =
    options.body === undefined || options.body === null
      ? null
      : JSON.stringify(options.body);
  const res = http.request(method, BASE_URL + path, body, params);
  unexpectedErrors.add(res.status >= 400 && !isExpectedLockConflict(res));
  return res;
}

function safeJson(res) {
  try {
    return res.json();
  } catch (e) {
    return null;
  }
}

function dataOf(res) {
  const json = safeJson(res);
  if (!json || typeof json !== 'object') {
    return null;
  }
  return Object.prototype.hasOwnProperty.call(json, 'data') ? json.data : json;
}

function collection(value) {
  if (Array.isArray(value)) {
    return value;
  }
  if (!value || typeof value !== 'object') {
    return [];
  }
  const keys = ['data', 'items', 'rows'];
  for (let i = 0; i < keys.length; i++) {
    if (Array.isArray(value[keys[i]])) {
      return value[keys[i]];
    }
  }
  return [];
}

function extractId(value, keys) {
  if (typeof value === 'number' || typeof value === 'string') {
    const direct = Number(value);
    return Number.isFinite(direct) ? Math.trunc(direct) : null;
  }
  if (!value || typeof value !== 'object') {
    return null;
  }
  for (let i = 0; i < keys.length; i++) {
    const raw = value[keys[i]];
    if (raw !== undefined && raw !== null) {
      const n = Number(raw);
      if (Number.isFinite(n)) {
        return Math.trunc(n);
      }
    }
  }
  return null;
}

function isExpectedLockConflict(res) {
  if (!res || res.status !== 400) {
    return false;
  }
  const json = safeJson(res);
  if (!json || typeof json !== 'object') {
    return false;
  }
  const message = String(json.message || json.error || '');
  return message.indexOf('bloqueada temporalmente') >= 0;
}

function loginAndGetToken(email, password, label, phase) {
  const res = request('POST', '/auth/login', {
    body: { correo: email, password: password },
    endpoint: '/auth/login',
    phase: phase,
    tags: { credential: label },
  });
  const payload = dataOf(res);
  const checks = {};
  checks[label + ' login 200'] = function (r) {
    return r.status === 200;
  };
  checks[label + ' login devuelve token'] = function () {
    return Boolean(payload && payload.token);
  };
  const ok = check(res, checks);
  if (ok && payload && payload.token) {
    loginDuration.add(res.timings.duration);
  }
  return { ok: ok, token: ok && payload ? payload.token : null, res: res };
}

function resolveToken(envToken, email, password, label, required, phase) {
  if (envToken) {
    return envToken;
  }
  if (email && password) {
    const result = loginAndGetToken(email, password, label, phase);
    if (result.ok && result.token) {
      return result.token;
    }
    throw new Error(
      label +
        ': POST /auth/login no devolvió token (status ' +
        result.res.status +
        '). Revisa credenciales.',
    );
  }
  if (required) {
    throw new Error(
      label + ': define un token o credenciales para este usuario de prueba.',
    );
  }
  return null;
}

function findWorkerId(adminToken, email) {
  if (!email) {
    return null;
  }
  const params = { rol: 'CLIENTE_TRABAJADOR' };
  if (email.indexOf('@') >= 0) {
    params.search = email.split('@')[0];
  }
  const res = request('GET', '/usuario/options?' + qs(params), {
    token: adminToken,
    endpoint: '/usuario/options',
    phase: 'setup',
  });
  const usuarios = collection(dataOf(res));
  const exacto = usuarios.filter(function (u) {
    return String(u.correo || u.email || '').toLowerCase() === email.toLowerCase();
  })[0];
  return extractId(exacto || usuarios[0], ['id_usuario', 'id']);
}

function refreshTokens(ctx) {
  if (!RUN_LOGIN) {
    return;
  }

  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    group('auth_login_admin', function () {
      const result = loginAndGetToken(
        ADMIN_EMAIL,
        ADMIN_PASSWORD,
        'admin',
        'iteration',
      );
      if (result.ok && result.token) {
        ctx.adminToken = result.token;
      }
    });
  }

  const workerEsDistinto =
    WORKER_EMAIL &&
    WORKER_PASSWORD &&
    (WORKER_EMAIL !== ADMIN_EMAIL || WORKER_PASSWORD !== ADMIN_PASSWORD);
  if (workerEsDistinto) {
    group('auth_login_worker', function () {
      const result = loginAndGetToken(
        WORKER_EMAIL,
        WORKER_PASSWORD,
        'worker',
        'iteration',
      );
      if (result.ok && result.token) {
        ctx.workerToken = result.token;
      }
    });
  }
}
