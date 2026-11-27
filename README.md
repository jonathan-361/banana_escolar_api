# Banana Escolar · API (NestJS 11 + Prisma 6 + MySQL)

Backend REST del sistema de incidencias escolares. **Autónomo**: esta carpeta se
instala y se enciende por sí sola, sin depender del monorepo `banana_full`.

| Recurso | URL |
|---|---|
| API | <http://localhost:3000/v1> |
| Swagger | <http://localhost:3000/docs> |
| OpenAPI JSON | <http://localhost:3000/docs-json> |
| Estado + MySQL | <http://localhost:3000/v1/health> |

## Requisitos

- Node.js 22 o superior (probado con 24.11).
- pnpm 10 o superior (probado con 12.16).
- MySQL 8.0+ accesible en `127.0.0.1:3306`.

## Puesta en marcha

```powershell
pnpm install          # instala deps y genera el Prisma Client (postinstall)
pnpm prisma:deploy    # aplica las migraciones sobre la base MySQL
pnpm prisma:seed      # opcional: cats, usuarios demo y reportes de ejemplo
pnpm dev              # arranca en modo watch
```

Para apagar: `Ctrl+C` en la terminal del `pnpm dev`.

### Otros comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Arranca la API con recarga automática |
| `pnpm build` | Compila TypeScript a `dist/` |
| `pnpm start:prod` | Ejecuta la versión compilada (`node dist/main`) |
| `pnpm lint` | ESLint sobre `src/` y `prisma/seed.ts` |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test` | Jest (27 pruebas) |
| `pnpm prisma:studio` | Prisma Studio para navegar la base |

## Configuración

El archivo `.env` es obligatorio: al arrancar, la API valida `DATABASE_URL`
(debe ser `mysql://...`) y que `JWT_ACCESS_SECRET` y `JWT_REFRESH_SECRET` tengan
al menos 32 caracteres y sean distintos. Si algo falla, la API se detiene con el
motivo exacto. Parta de `.env.example`.

Variables opcionales (tienen valor por defecto, ver `.env.example`):
`N8N_*` para los webhooks y `ASSISTANT_*` para el asistente de FAQ.

## Estructura

```
src/
  main.ts               bootstrap, CORS, helmet, ValidationPipe, Swagger
  app.module.ts         módulos globales y guards (JWT, roles, service key, throttler)
  config/               carga y validación del entorno
  database/             PrismaService
  common/               guards, filtros, decoradores, utilidades
  integrations/         almacenamiento local y webhooks firmados
  modules/              auth, users, categories, reports, uploads,
                        analytics, assistant, health
packages/               config-eslint y config-typescript (paquetes del workspace)
prisma/                 schema, migraciones y seed
```

Cada módulo sigue la separación `application` (casos de uso) / `domain`
(reglas) / `infrastructure` (adaptadores) / `presentation` (controladores).

## Credenciales demo

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@banana.local` | `Admin123!` |
| Técnico | `tecnico1@banana.local` | `Tecnico123!` |
| Solicitante | `usuario1@banana.local` | `Usuario123!` |

El login es `POST /v1/auth/login` con el campo `correo` (no `email`) y `password`.

## Módulos del sistema completo

Esta carpeta contiene **solo el backend**. El resto del sistema vive en el
monorepo `../banana_full`:

| Parte | Ubicación |
|---|---|
| Web (React 19 + Vite) | `../banana_full/apps/web` |
| Móvil (Flutter) | `../banana_full/apps/mobile` |
| ETL (carga CSV → MySQL) | `../banana_full/tools/etl` |
| Benchmark de carga | `../banana_full/tools/benchmark` |
| Cliente TypeScript compartido | `../banana_full/packages/api-client` |
| MySQL y n8n (Docker) | `../banana_full/infra` |
| Documentación | `../banana_full/docs` y `../banana_full/GUIA_PUESTA_EN_MARCHA.md` |

La web y el móvil consumen esta API por HTTP; ninguno necesita cambios aquí.
