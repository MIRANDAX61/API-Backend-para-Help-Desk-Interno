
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

## Categorías

| Método y ruta | Roles permitidos | Descripción |
|---|---|---|
| `GET /categorias` | Cualquier usuario autenticado | Lista el catálogo ordenado por nombre |
| `GET /categorias/:id` | Cualquier usuario autenticado | Consulta una categoría (`404` si no existe) |
| `POST /categorias` | `ADMIN`, `AGENTE` | Crea una categoría (`409` si el nombre ya existe) |
| `PATCH /categorias/:id` | `ADMIN`, `AGENTE` | Edita nombre, descripción o `activa` (`409` si el nombre ya existe) |
| `DELETE /categorias/:id` | `ADMIN`, `AGENTE` | Elimina una categoría sin tickets asociados |

Un `EMPLEADO` que intente crear, editar o eliminar recibe `403 Forbidden`.
El nombre de la categoría es único (`UNIQUE` en la base de datos).

**Decisión al eliminar:** no se puede eliminar una categoría que tenga tickets
asociados. La llave foránea `Ticket.categoria` usa `onDelete: Restrict`, por lo
que la base de datos bloquea el borrado y la API responde `409 Conflict`. Así
ningún ticket queda apuntando a una categoría inexistente.
