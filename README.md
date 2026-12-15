# Sistema HelpDesk — Backend API

Backend empresarial para la gestión integral de soporte técnico, mesa de ayuda, inventario de activos tecnológicos (equipos, hardware y software), administración de clientes/sucursales, programación de citas en campo, auditoría de eventos y comunicación en tiempo real.

## Tabla de Contenidos

- [Descripción General](#descripción-general)

- [Stack Tecnológico](#stack-tecnológico)

- [Arquitectura del Sistema](#arquitectura-del-sistema)

- [Estructura del Proyecto](#estructura-del-proyecto)

- [Módulos Principales](#módulos-principales)

- [Roles y Control de Acceso (RBAC)](#roles-y-control-de-acceso-rbac)

- [Instalación y Ejecución](#instalación-y-ejecución)

- [Variables de Entorno](#variables-de-entorno)

- [Pruebas y Calidad de Código](#pruebas-y-calidad-de-código)

- [Documentación API](#documentación-api)

## Descripción General

El sistema **HelpDesk** centraliza y automatiza el ciclo de vida de atención de incidencias técnicas (tickets) y el control de activos de TI para empresas clientes y sus respectivas sucursales:

- **Atención Multinivel:** Flujo completo desde la creación del ticket por el trabajador, atención remota por soporte técnico, derivación a soporte en campo (In-Situ) con reserva de horarios (_SoftLock_), hasta el cierre y auditoría.

- **Hoja de Vida de Activos:** Control detallado de equipos, historial de instalación/reemplazo de componentes de hardware y asignación/caducidad de licencias de software.

- **Dashboards por Perfil:** Métricas e indicadores en tiempo real adaptados a cada rol del sistema.

- **Chat en Tiempo Real:** Comunicación directa vinculada a cada ticket mediante WebSockets y caché distribuida.

## Stack Tecnológico

| Capa / Función                      | Tecnología                                                         |
| ----------------------------------- | ------------------------------------------------------------------ |
| **Framework Principal**             | NestJS (Node.js + TypeScript)                                      |
| **Base de Datos Relacional**        | MySQL / PostgreSQL (vía Prisma ORM)                                |
| **Base de Datos Documental (Chat)** | MongoDB (Mongoose)                                                 |
| **Caché / Mensajería Temporal**     | Redis                                                              |
| **Tiempo Real**                     | WebSockets (`Socket.IO` / NestJS Gateways)                         |
| **Autenticación y Seguridad**       | JWT (`Passport-JWT`), `bcrypt`, Guards de Roles                    |
| **Documentación API**               | Swagger / OpenAPI                                                  |
| **Calidad y Testing**               | Jest (Unit/Integration), `oxlint`, Prettier, `k6` (Stress Testing) |
| **Contenedores / CI**               | Docker Compose, GitHub Actions                                     |

## Arquitectura del Sistema

El proyecto implementa **Arquitectura Hexagonal (Ports & Adapters)** combinada con principios de **Domain-Driven Design (DDD)** y **Clean Architecture** dentro de cada módulo de negocio:

```
┌─────────────────────────────────────────────────────────────────┐
│                        INFRASTRUCTURE                           │
│  Controllers (REST) · Gateways (WS) · DTOs HTTP · Guards/Pipes  │
│  Prisma Repositories · Mongo Repositories · Redis · Mappers     │
└───────────────────────────────┬─────────────────────────────────┘
                                │ implementa / invoca
┌───────────────────────────────▼─────────────────────────────────┐
│                         APPLICATION                             │
│         Use Cases · Application DTOs · Services · Validators    │
└───────────────────────────────┬─────────────────────────────────┘
                                │ orquesta
┌───────────────────────────────▼─────────────────────────────────┐
│                           DOMAIN                                │
│    Entities · State Machines · Repository Ports · Criteria      │
│    Domain Enums · Domain Exceptions                             │
└─────────────────────────────────────────────────────────────────┘
```

### Principios clave aplicados:

- **Aislamiento del Dominio:** Las entidades, máquinas de estado (como los estados de `Ticket` y `CitaSoporte`) y puertos de repositorio no dependen de frameworks ni del ORM.

- **Inversión de Dependencias:** Los casos de uso dependen exclusivamente de interfaces (`Ports`), inyectadas desde los módulos de NestJS mediante tokens.

- **Formato de Respuesta Estandarizado:** Interceptor global (`ResponseInterceptor`) y filtro global de excepciones (`GlobalExceptionFilter`) que unifican las respuestas HTTP bajo la estructura `{ status, message, data }`.

## Estructura del Proyecto

```
HelpDesk-BackEnd/
├── .github/workflows/       # Pipelines de CI (GitHub Actions)
├── docs/                    # Documentación técnica (CI, Unit Testing)
├── perf-tests/              # Pruebas de estrés y rendimiento con k6
├── prisma/
│   ├── migrations/          # Historial de migraciones de base de datos
│   └── schema.prisma        # Esquema relacional completo
├── src/
│   ├── app.module.ts        # Módulo raíz de la aplicación
│   ├── main.ts              # Punto de entrada, Swagger, Pipes y CORS
│   ├── auditoria/           # Registro de auditoría (cierres, derivaciones, reaperturas)
│   ├── auth/                # Autenticación JWT, registro, recuperación y RBAC
│   ├── chat/                # Mensajería en tiempo real por ticket (WS + Mongo + Redis)
│   ├── citas/               # Gestión de citas en campo, auto-asignación y SoftLocks
│   ├── clientes/            # Gestión de clientes (natural/jurídico), sucursales y áreas
│   ├── common/              # Interceptores, filtros globales, PrismaService y utilidades
│   ├── dashboard/           # Métricas y KPIs segmentados por rol
│   ├── equipos/             # Inventario de equipos y hoja de vida (hardware/software)
│   ├── hardware/            # Catálogo, stock y estados de componentes físicos
│   ├── planes/              # Planes de soporte y contratos de servicio
│   ├── software/            # Catálogo de software, licencias y alertas de vencimiento
│   ├── tickets/             # Gestión integral de incidencias y flujo de estados
│   └── usuarios/            # Administración de usuarios internos y trabajadores
├── test/                    # Pruebas unitarias y de integración
├── datosdeprueba.sql        # Script SQL con datos iniciales para pruebas locales
├── docker-compose.yml       # Servicios auxiliares (BD, Redis, MongoDB)
└── package.json
```

## Módulos Principales

- **`auth` & `usuarios`:** Registro, inicio de sesión con emisión de JWT, confirmación de cuenta, recuperación de contraseña y gestión de perfiles.

- **`clientes`:** Administración jerárquica de **Clientes** (personas jurídicas y naturales), **Sucursales** (con geolocalización/coordenadas y encargados) y **Áreas/Departamentos**.

- **`equipos`, `hardware` & `software`:** Inventario de activos tecnológicos, asignación a trabajadores, control de stock de piezas/licencias e historial técnico de instalaciones y retiros.

- **`tickets`:** Creación, asignación, seguimiento, espera de repuestos, reapertura y cierre documentado de incidencias técnicas.

- **`citas`:** Programación y auto-asignación de visitas técnicas en sitio, bloqueo temporal de franjas horarias (_SoftLock_) y transiciones de estado (`Pendiente`, `En_Camino`, `Completada`, `Reprogramada`, `Cancelada`).

- **`dashboard`:** Endpoints especializados de analítica y operación diaria para **Administrador**, **Soporte Remoto**, **Soporte In-Situ** y **Cliente Trabajador**.

- **`chat`:** Salas de chat vinculadas a tickets mediante WebSockets, persistencia en MongoDB y caché en Redis.

- **`auditoria`:** Trazabilidad de acciones críticas (derivaciones a campo, esperas de repuesto, reaperturas y cierres).

- **`planes`:** Definición y asignación de planes de servicio / SLA.

## Roles y Control de Acceso (RBAC)

El sistema controla el acceso mediante `JwtAuthGuard` y `RolesGuard`, extrayendo la identidad (`sub`) y el rol directamente del token JWT:

| Rol                      | Descripción y Alcance Operativo                                                                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`ADMINISTRADOR`**      | Control total del sistema: gestión de usuarios, clientes, sucursales, planes, inventario global de equipos/hardware/software, monitoreo de licencias por vencer y métricas generales.       |
| **`SOPORTE_TECNICO`**    | Atención remota de tickets asignados, diagnóstico inicial, comunicación vía chat con el cliente, resolución en primer contacto o derivación a soporte en campo.                             |
| **`SOPORTE_INSITU`**     | Atención técnica presencial en sucursales: gestión de agenda de visitas en campo, actualización de estados en ruta (`En_Camino`, `Completada`) e intervención física de equipos.            |
| **`CLIENTE_EMPRESA`**    | Representante principal de la empresa cliente: supervisión global de sus sucursales, contratos/planes activos, inventario asignado y seguimiento general de incidencias de su organización. |
| **`CLIENTE_SUCURSAL`**   | Encargado o responsable a nivel de sede/sucursal: gestión y supervisión de equipos, áreas, trabajadores e incidencias reportadas dentro de su sucursal asignada.                            |
| **`CLIENTE_TRABAJADOR`** | Reporte de incidencias sobre su equipo asignado, seguimiento en tiempo real del estado de sus tickets, comunicación con el técnico asignado y visualización de visitas programadas.         |

## Instalación y Ejecución

### 1. Clonar e instalar dependencias

```bash
git clone <URL_DEL_REPOSITORIO>
cd HelpDesk-BackEnd
npm install
```

### 2. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto tomando como referencia la sección [Variables de Entorno](#variables-de-entorno).

### 3. Levantar servicios con Docker (opcional)

```bash
docker-compose up -d
```

### 4. Generar cliente y ejecutar migraciones de Prisma

```bash
npx prisma generate
npx prisma migrate deploy
```

_(Opcional)_ Para cargar datos iniciales de prueba en entorno local, ejecuta el script `datosdeprueba.sql` en tu gestor de base de datos.

### 5. Iniciar el servidor

```bash
# Modo desarrollo (con hot-reload)
npm run start:dev

# Compilar y ejecutar en producción
npm run build
npm run start:prod
```

## Variables de Entorno

Ejemplo de configuración para entorno local (`.env`):

```env
# Servidor
PORT=3000
NODE_ENV=development

# Base de Datos Relacional (Prisma)
DATABASE_URL="mysql://usuario:password@localhost:3306/helpdesk_db"

# Autenticación JWT
JWT_SECRET="clave_secreta_jwt"
JWT_EXPIRES_IN="1d"

# MongoDB (Módulo de Chat)
MONGO_URI="mongodb://localhost:27017/helpdesk_chat"

# Redis (Caché de Chat / Sesiones)
REDIS_HOST="localhost"
REDIS_PORT=6379
```

## Pruebas y Calidad de Código

```bash
# Verificación de tipos TypeScript
npx tsc --noEmit

# Linter (oxlint)
npm run lint

# Pruebas unitarias e integración
npm run test
npm run test:cov

# Pruebas de carga / estrés (requiere k6 instalado)
k6 run perf-tests/stress-test.js
```

## Documentación API

Una vez iniciado el servidor en modo desarrollo, la especificación interactiva **Swagger / OpenAPI** estará disponible en:

```text
http://localhost:3000/api/docs
```
