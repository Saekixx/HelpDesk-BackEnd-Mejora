# Pruebas de estrés k6 — helpdesk-backend

Suite de carga/estrés sobre endpoints HTTP **reales** del NestJS. Toda la suite vive fuera de `src/`:

`C:\Users\USUARIO\Documents\Proyectos Propios\helpdesk-backend\perf-tests\`

Archivos:

- `stress-test.js`: escenario k6 con ramp-up, carga sostenida y pico de estrés.
- `README.md`: esta guía.
- `k6-summary.json`: se genera al ejecutar la suite (no versionar).

No se modifica la lógica de negocio. No se usan rutas inventadas: las rutas, DTOs y guards se verificaron en los controladores, DTOs y Swagger del proyecto.

## 1. Requisitos

- Backend corriendo con MySQL (`DATABASE_URL`), MongoDB (`MONGO_URI`) y Redis (`REDIS_HOST`/`REDIS_PORT`).
- k6 CLI instalado, o Docker para usar `grafana/k6`.
- Un entorno **staging/local aislado**. Esta suite crea tickets, auditoría y soft-locks.
- Dos tipos de usuario de prueba:
  - **Admin/soporte** (`ADMINISTRADOR`, `SOPORTE_TECNICO` o `SOPORTE_INSITU`) para `/equipos`, `/sucursales`, `/usuario/options` y `/citas-soporte`.
  - **Trabajador cliente** (`CLIENTE_TRABAJADOR`) con al menos un equipo asignado para `POST /ticket`.

> Importante: los ejemplos de Swagger (`admin@zaint.com` / `12345678`) son ejemplos del DTO, no credenciales confirmadas. Configura credenciales reales de tu entorno. No pongas secretos en este archivo ni los commitees.

## 2. Qué ejerce la suite

| Grupo k6 | Endpoint real | Método | Resultado esperado |
|---|---|---:|---|
| `auth_login_admin` / `auth_login_worker` | `/auth/login` | POST | 200, `data.token` |
| `ticket_queries` | `/ticket?page=1&limit=10&estado=Pendiente` | GET | 200, `{ data: { data, meta } }` |
| `ticket_queries` | `/ticket/:id` | GET | 200 |
| `equipos_inventory` | `/equipos?page=1&limit=10&estado=Activo` | GET | 200 |
| `equipos_inventory` | `/equipos/options` | GET | 200 |
| `equipos_inventory` | `/equipos/estadisticas` | GET | 200 |
| `equipos_inventory` | `/equipos/:id` | GET | 200 |
| `ticket_create_manage` | `/ticket` | POST | 201, `data.id_tickets` |
| `ticket_create_manage` | `/ticket/:id/close` | PATCH | 200 |
| `ticket_create_manage` | `/ticket/:id/reopen` | PATCH | 200 |
| `ticket_create_manage` (opcional) | `/ticket/:id/assign-support` | PATCH | 200; body es un número crudo |
| `concurrency_locks` | `/soft-lock/disponibilidad?id_tecnico=&fecha=&id_sucursal=` | GET | 200, 3 franjas |
| `concurrency_locks` | `/soft-lock` | POST | 201 o 400 esperado por franja bloqueada |
| `concurrency_locks` | `/citas-soporte?estado=Pendiente&page=1&limit=10` | GET | 200 |

Detalles reales verificados:

- No existe `/auth/refresh`; el JWT de login dura `1d`.
- No existe ningún endpoint HTTP de `DELETE` para limpiar datos.
- `/ticket` tiene `JwtAuthGuard`; el `@Roles(CLIENTE_TRABAJADOR)` no se ejecuta porque el controlador no aplica `RoleGuard`, pero `CreateTicketUseCase` valida que el equipo pertenezca al usuario del JWT.
- `/equipos`, `/sucursales`, `/usuario/options` y `/citas-soporte` sí aplican `JwtAuthGuard + RoleGuard` según el endpoint.
- `/soft-lock/*` no tiene guards; el script igual envía el token por consistencia.
- Los gateways WebSocket (`/chat`, `/tickets`) no entran en esta suite: no exigen token y `send_message` escribe en MongoDB.
- `POST /citas-soporte/derivar` no se usa: requiere un `lock_token` vigente, ticket, sucursal y usuario válidos; la cobertura de concurrencia se hace con soft-locks y consulta de citas.
- El cron `tickets.cron.service.ts` reasigna tickets pendientes cada minuto y emite eventos WebSocket; los estados pueden cambiar durante la prueba.

## 3. Configuración

Variables de entorno soportadas:

| Variable | Propósito | Valor por defecto |
|---|---|---|
| `BASE_URL` | URL base del backend | `http://127.0.0.1:3000` |
| `K6_ADMIN_EMAIL` / `K6_ADMIN_PASSWORD` | Credenciales para medir `/auth/login` y descubrir IDs | vacías |
| `K6_ADMIN_TOKEN` | JWT alternativo si no se quiere usar login | vacío |
| `K6_WORKER_EMAIL` / `K6_WORKER_PASSWORD` | Credenciales del trabajador que crea tickets | vacías |
| `K6_WORKER_TOKEN` | JWT alternativo del trabajador | vacío |
| `K6_WORKER_ID` | ID del trabajador; evita la búsqueda por correo | autodescubierto |
| `K6_EQUIPO_ID` | Equipo asignado al trabajador | autodescubierto |
| `K6_TICKET_ID` | Ticket existente para `GET /ticket/:id` | autodescubierto |
| `K6_SUCURSAL_ID` | Sucursal usada en disponibilidad de franjas | autodescubierta |
| `K6_TECNICO_ID` | Técnico usado en soft-locks y asignación opcional | autodescubierto |
| `K6_FECHA` | Fecha `YYYY-MM-DD` para soft-locks | fecha UTC actual |
| `K6_FRANJA` | Una de `09:00 - 12:00`, `12:00 - 15:00`, `15:00 - 18:00` | `09:00 - 12:00` |
| `K6_RUN_LOGIN` | Medir `/auth/login` en cada iteración | `true` |
| `K6_CREATE_TICKETS` | Crear/cerrar/reabrir tickets | `true` |
| `K6_TOUCH_LOCKS` | Ejercer soft-locks y citas | `true` |
| `K6_ASSIGN_SUPPORT` | Llamar también `PATCH /ticket/:id/assign-support` | `false` |
| `K6_THINK_TIME` | Pausa entre iteraciones, en segundos | `0.1` |
| `K6_RAMP_VUS` | VUs al final del ramp-up y durante la carga sostenida | `5` |
| `K6_PEAK_VUS` | VUs durante el pico | `15` |
| `K6_RAMP_DURATION` / `K6_SUSTAINED_DURATION` / `K6_PEAK_DURATION` / `K6_RAMP_DOWN_DURATION` | Duraciones de las etapas | `30s`, `1m`, `30s`, `30s` |
| `K6_SUMMARY_PATH` | Ruta del JSON de salida | `perf-tests/k6-summary.json` |

Perfil por defecto:

1. `ramp-up`: 0 → 5 VUs en 30 s.
2. `sustained`: 5 VUs durante 1 min.
3. `stress peak`: 5 → 15 VUs en 30 s.
4. `ramp-down`: 15 → 0 VUs en 30 s.

### Cómo obtener un token

En Swagger (`http://127.0.0.1:3000/docs`):

1. `POST /auth/login` con `correo` y `password` reales.
2. Copiar `data.token` de la respuesta.
3. Exportarlo como `K6_ADMIN_TOKEN` o `K6_WORKER_TOKEN`.

Si solo usas tokens, desactiva el login medido con `K6_RUN_LOGIN=false`.

### Descubrimiento de IDs

Si no defines IDs manualmente, `setup()` los obtiene así:

- `K6_SUCURSAL_ID` ← primer elemento de `GET /sucursales`.
- `K6_TECNICO_ID` ← primer resultado de `GET /usuario/options?rol=SOPORTE_TECNICO`.
- `K6_WORKER_ID` ← coincidencia por correo en `GET /usuario/options?rol=CLIENTE_TRABAJADOR`.
- `K6_EQUIPO_ID` ← equipo con `id_trabajador` igual al trabajador, desde `GET /equipos?asignacion=Asignados`.
- `K6_TICKET_ID` ← primer ticket de `GET /ticket?page=1&limit=1`.

Para un resultado determinista, define explícitamente `K6_WORKER_ID`, `K6_EQUIPO_ID`, `K6_SUCURSAL_ID` y `K6_TECNICO_ID`.

## 4. Ejecución

Desde la raíz del repo, con PowerShell:

```powershell
$env:BASE_URL = 'http://127.0.0.1:3000'
$env:K6_ADMIN_EMAIL = 'admin@tu-entorno.local'
$env:K6_ADMIN_PASSWORD = 'password-real'
$env:K6_WORKER_EMAIL = 'trabajador@tu-entorno.local'
$env:K6_WORKER_PASSWORD = 'password-real'
$env:K6_EQUIPO_ID = '3'
$env:K6_SUCURSAL_ID = '1'
$env:K6_TECNICO_ID = '2'

k6 run perf-tests/stress-test.js
```

Solo con tokens (sin medir login):

```powershell
$env:BASE_URL = 'http://127.0.0.1:3000'
$env:K6_ADMIN_TOKEN = 'eyJhbGciOi...'
$env:K6_WORKER_TOKEN = 'eyJhbGciOi...'
$env:K6_RUN_LOGIN = 'false'
$env:K6_EQUIPO_ID = '3'

k6 run perf-tests/stress-test.js
```

Con Docker (útil si k6 no está instalado en el host):

```powershell
docker run --rm -i `
  -e BASE_URL=http://host.docker.internal:3000 `
  -e K6_ADMIN_EMAIL=admin@tu-entorno.local `
  -e K6_ADMIN_PASSWORD=password-real `
  -e K6_WORKER_EMAIL=trabajador@tu-entorno.local `
  -e K6_WORKER_PASSWORD=password-real `
  -e K6_EQUIPO_ID=3 `
  -e K6_SUCURSAL_ID=1 `
  -e K6_TECNICO_ID=2 `
  -e K6_SUMMARY_PATH=/perf-tests/k6-summary.json `
  -v "${PWD}/perf-tests:/perf-tests" `
  grafana/k6 run /perf-tests/stress-test.js
```

## 5. Métricas y umbrales

- `http_req_duration`: latencia HTTP; umbral `p(95) < 2000 ms`.
- `unexpected_http_errors`: tasa de errores ≥400 **excluyendo** el 400 esperado de soft-lock; umbral `< 1%`.
- `http_req_failed`: métrica nativa de k6; **sí cuenta** los 400 esperados de soft-lock. No se usa como umbral para no penalizar conflictos esperados.
- `login_duration_ms`: latencia de `/auth/login`.
- `created_tickets`: tickets creados por la corrida.
- `lock_conflicts`: respuestas 400 esperadas por franja ya bloqueada.

El conflicto esperado se detecta por el mensaje `bloqueada temporalmente` del `BadRequestException` de `CreateSoftLockUseCase`.

Al terminar, k6 imprime un resumen y escribe `perf-tests/k6-summary.json` con los valores agregados.

## 6. Aislamiento y limpieza

- **No ejecutar contra producción.** La suite inserta tickets, eventos de auditoría y soft-locks.
- No hay endpoints de borrado. Para reiniciar un entorno local, `datosdeprueba.sql` ejecuta `TRUNCATE` de todas las tablas; ejecútalo manualmente **solo** cuando quieras reiniciar intencionalmente la BD local. No hay script npm de seed.
- Los soft-locks expiran a los 5 minutos; los tickets y su auditoría quedan persistidos con asunto `k6 stress ...`.
- Usa un usuario/ BD de prueba distintos a los de desarrollo manual. Si necesitas saltar escrituras: `K6_CREATE_TICKETS=false` y `K6_TOUCH_LOCKS=false` dejan solo lecturas y login.
- El cron de tickets puede reasignar tickets pendientes cada minuto; eso no es un error de la suite, pero puede cambiar estados durante la corrida.

## 7. Estado de ejecución

Este repositorio no incluye aún una corrida controlada con métricas reales: el host donde se generó la suite no tiene `k6` instalado y no se usaron credenciales de prueba reales. Para obtener métricas, ejecuta uno de los comandos anteriores en tu entorno controlado.
