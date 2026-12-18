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

## Formato de errores

Todos los errores de la API devuelven la misma estructura JSON (filtro global
`AllExceptionsFilter`):

```json
{
  "statusCode": 404,
  "error": "Not Found",
  "message": "Ticket no encontrado",
  "path": "/tickets/123",
  "timestamp": "2026-12-18T00:00:00.000Z"
}
```

- `message` siempre es un string; los mensajes de validación se unen con `; `.
- Los errores 5xx devuelven un mensaje genérico (`Error interno del servidor`).
  Las trazas y los detalles de Prisma/PostgreSQL solo se registran en el log del
  servidor, nunca en la respuesta.
- Los mensajes 4xx que parezcan detalles internos se reemplazan por uno genérico.
- El interceptor global `SanitizeResponseInterceptor` elimina campos sensibles
  como `password`, `passwordHash`, `password_hash`, `secret` o `apiKey` de todas
  las respuestas (incluidas las anidadas). `access_token` se conserva porque es
  la respuesta esperada del login.

## Canal de notificaciones

Elegimos **correo electrónico (Nodemailer)** como canal de notificaciones porque
es el medio que el usuario ya revisa a diario, no requiere que tenga la app
abierta (a diferencia de WebSockets) y es sencillo de integrar. Las
notificaciones también se guardan en la base de datos para poder consultarlas
desde la API. Las credenciales SMTP se configuran mediante variables de entorno
(`MAIL_HOST`, `MAIL_USER`, `MAIL_PASS`, etc.).
