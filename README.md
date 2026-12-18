# Help Desk API

API REST para la gestión de incidencias y solicitudes internas de una organización.

## Tecnologías

- NestJS
- TypeScript
- PostgreSQL
- Prisma ORM
- JWT
- class-validator
- Socket.io o Nodemailer
- Swagger
- Git y GitHub

## Instalación y ejecución

**Requisitos previos:** Node.js 20+, pnpm y PostgreSQL.

**1. Clonar el repositorio**

```bash
git clone https://github.com/MIRANDAX61/API-Backend-para-Help-Desk-Interno.git
cd API-Backend-para-Help-Desk-Interno
```

**2. Instalar dependencias**

```bash
pnpm install
```

**3. Crear la base de datos**

```bash
psql -U postgres -c "CREATE DATABASE helpdesk_db;"
```

**4. Configurar variables de entorno** — copia el ejemplo y llena tus valores:

```bash
cp .env.example .env
```

| Variable                                                        | Descripción                                                                  |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `DATABASE_URL`                                                  | `postgresql://postgres:TU_PASSWORD@localhost:5432/helpdesk_db?schema=public` |
| `PORT`                                                          | Puerto de la API (ej. 3001)                                                  |
| `JWT_SECRET`                                                    | Clave secreta para firmar los tokens                                         |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`, `MAIL_FROM` | SMTP para correos (opcional; vacío = modo prueba Ethereal)                   |

**5. Generar Prisma y aplicar migraciones**

```bash
npx prisma generate --config ./prisma7.config.ts
npx prisma migrate dev --config ./prisma7.config.ts
```

**6. Levantar el servidor**

```bash
pnpm run start:dev
```

La API corre en `http://localhost:3001` y la documentación Swagger en `http://localhost:3001/docs`.

## Convención de ramas

| Prefijo  | Uso                           | Ejemplo             |
| -------- | ----------------------------- | ------------------- |
| feature/ | Nueva funcionalidad           | feature/auth-jwt    |
| fix/     | Corrección de errores         | fix/tickets-status  |
| docs/    | Documentación                 | docs/readme         |
| test/    | Pruebas                       | test/comments       |
| chore/   | Configuración y mantenimiento | chore/project-setup |

## Convención de commits

Utilizaremos Conventional Commits:

`tipo(modulo): descripcion breve`

Ejemplos:

- feat(auth): implement JWT login
- feat(categories): create category CRUD
- fix(tickets): validate status transitions
- docs(readme): update documentation
- test(comments): add service tests
- chore(config): configure environment

## Flujo de trabajo Git

1. Actualizar la rama main.
2. Crear una rama por funcionalidad.
3. Realizar los cambios y pruebas.
4. Crear commits descriptivos.
5. Subir la rama a GitHub.
6. Crear un Pull Request hacia main.
7. Revisar y aprobar el Pull Request antes de fusionarlo.

## Arquitectura

Cada módulo tendrá su propio:

- Module
- Controller
- Service

## Endpoints y permisos

Roles permitidos en cada endpoint (entre paréntesis):

| Método | Ruta | Roles permitidos |
| --- | --- | --- |
| GET | `/` | Público (sin token) |
| POST | `/auth/register` | Público (crea un `EMPLEADO`) |
| POST | `/auth/login` | Público |
| POST | `/usuarios` | `ADMIN` |
| GET | `/usuarios` | `ADMIN`, `AGENTE` |
| GET | `/usuarios/me` | `ADMIN`, `AGENTE`, `EMPLEADO` |
| GET | `/usuarios/:id` | `ADMIN`, `AGENTE` |
| GET | `/usuarios/rol/:rol` | `ADMIN`, `AGENTE` |
| GET | `/categorias` | `ADMIN`, `AGENTE`, `EMPLEADO` |
| GET | `/categorias/:id` | `ADMIN`, `AGENTE`, `EMPLEADO` |
| POST | `/categorias` | `ADMIN` |
| PATCH | `/categorias/:id` | `ADMIN` |
| DELETE | `/categorias/:id` | `ADMIN` |
| GET | `/metricas` | `ADMIN`, `AGENTE` |
| POST | `/tickets` | `ADMIN`, `EMPLEADO` |
| GET | `/tickets` | `ADMIN`, `AGENTE`, `EMPLEADO` |
| GET | `/tickets/mis` | `ADMIN`, `AGENTE`, `EMPLEADO` |
| GET | `/tickets/:id` | `ADMIN`, `AGENTE`, `EMPLEADO` |
| PATCH | `/tickets/:id/estado` | `ADMIN`, `AGENTE` |
| PATCH | `/tickets/:id/asignar` | `ADMIN`, `AGENTE` |
| GET | `/notificaciones` | `ADMIN`, `AGENTE`, `EMPLEADO` |
| PATCH | `/notificaciones/:id/leida` | `ADMIN`, `AGENTE`, `EMPLEADO` |
| POST | `/tickets/:ticketId/comentarios` | `EMPLEADO`, `AGENTE` |
| GET | `/tickets/:ticketId/comentarios` | `ADMIN`, `AGENTE`, `EMPLEADO` |

Notas de visibilidad: en `GET /tickets` y `GET /tickets/:id` un `EMPLEADO` solo
ve sus propios tickets; `ADMIN` y `AGENTE` ven todos. Cada usuario solo puede
consultar y marcar como leídas sus propias notificaciones.

## Canal de notificaciones

Elegimos **correo electrónico (Nodemailer)** como canal de notificaciones porque
es el medio que el usuario ya revisa a diario, no requiere que tenga la app
abierta (a diferencia de WebSockets) y es sencillo de integrar. Las
notificaciones también se guardan en la base de datos para poder consultarlas
desde la API. Las credenciales SMTP se configuran mediante variables de entorno
(`MAIL_HOST`, `MAIL_USER`, `MAIL_PASS`, etc.).

### Notificaciones al cambiar el estado de un ticket

- `PATCH /tickets/:id/estado` (`ADMIN`/`AGENTE`) actualiza el estado y genera
  una notificación de tipo `ESTADO_CAMBIADO`.
- La notificación se dirige únicamente al **creador** del ticket: se guarda en
  la tabla `notificaciones` con su `usuarioId` y se envía por correo solo a su
  email, no a todos los usuarios.
- La notificación es un efecto secundario: si falla su creación o el envío del
  correo, se registra una advertencia en el log y el cambio de estado igual
  queda guardado (el endpoint responde con el ticket actualizado).

También se generan notificaciones al crear un ticket (`TICKET_CREADO` para el
creador), al asignarlo (`TICKET_ASIGNADO` para el agente) y al comentarlo
(`NUEVO_COMENTARIO` para el creador y el agente, sin notificar al autor).

### Consultar y marcar notificaciones

Cualquier usuario autenticado puede consultar sus propias notificaciones:

- `GET /notificaciones`: devuelve solo las notificaciones del usuario del token,
  ordenadas de la más reciente a la más antigua.
- `PATCH /notificaciones/:id/leida`: marca la notificación como leída. Si no
  existe o pertenece a otro usuario responde `404 Not Found`.

Ambos endpoints requieren `Authorization: Bearer <access_token>` y aparecen en
Swagger bajo la etiqueta **Notificaciones**.

## Datos de demostración (US-22)

Para cargar los datos de demostración en la base de datos:

```bash
pnpm exec prisma db seed
```

El seed utiliza operaciones `upsert`, por lo que puede ejecutarse varias veces sin duplicar los registros de demostración.

Incluye:
- 1 usuario ADMIN.
- 1 usuario AGENTE.
- 1 usuario EMPLEADO.
- 3 categorías.
- 4 tickets en diferentes estados.
- 3 comentarios asociados a los tickets.

### Credenciales de demostración

| Rol | Correo |
|---|---|
| ADMIN | admin.demo@example.com |
| AGENTE | agente.demo@example.com |
| EMPLEADO | empleado.demo@example.com |

**Contraseña común:** `DemoHelpDesk2026!`

Estas credenciales son exclusivamente para desarrollo y demostración. No deben utilizarse en producción.
