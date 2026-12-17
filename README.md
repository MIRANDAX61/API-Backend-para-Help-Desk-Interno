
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

## Convención de ramas

| Prefijo | Uso | Ejemplo |
|---|---|---|
| feature/ | Nueva funcionalidad | feature/auth-jwt |
| fix/ | Corrección de errores | fix/tickets-status |
| docs/ | Documentación | docs/readme |
| test/ | Pruebas | test/comments |
| chore/ | Configuración y mantenimiento | chore/project-setup |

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

## Tickets: visibilidad por rol

| Método y ruta | Roles | Descripción |
|---|---|---|
| `POST /tickets` | Todos | Crea un ticket; el creador se toma del JWT |
| `GET /tickets/mis` | Todos | Lista solo los tickets creados por el usuario autenticado |
| `GET /tickets` | Todos | `EMPLEADO`: solo sus tickets. `ADMIN` y `AGENTE`: todos los tickets |
| `GET /tickets/:id` | Todos | `ADMIN` y `AGENTE`: cualquiera. `EMPLEADO`: solo si es suyo (`404` si es de otra persona) |
| `PATCH /tickets/:id/estado` | `ADMIN`, `AGENTE` | Cambia el estado del ticket |
| `PATCH /tickets/:id/asignar` | `ADMIN`, `AGENTE` | Asigna el ticket a un agente |

La regla de visibilidad se aplica en el servidor usando el `id` y el `rol` del
usuario autenticado (tomados del JWT); no depende de ningún filtro enviado por
la URL. Cada ticket incluye `categoria`, `creador` y `agente` (o `null` si
todavía no está asignado).
