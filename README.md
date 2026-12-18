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
