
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

## Autenticación y perfil

| Método y ruta | Auth | Descripción |
|---|---|---|
| `POST /auth/register` | No | Registra un usuario (nace con rol `EMPLEADO`). El correo duplicado responde `409`. |
| `POST /auth/login` | No | Devuelve un JWT. Credenciales inválidas responden `401` genérico. |
| `GET /users/me` | Sí (JWT) | Devuelve los datos del usuario autenticado, incluido su `rol`. Sin token o con token inválido responde `401`. Nunca incluye la contraseña ni su hash. |

Ejemplo de perfil:

```bash
curl -H "Authorization: Bearer <TU_TOKEN>" http://localhost:3000/users/me
```

```json
{
  "id": "uuid-del-usuario",
  "nombre": "María",
  "email": "maria@ejemplo.com",
  "rol": "EMPLEADO",
  "createdAt": "2026-12-15T00:00:00.000Z",
  "updatedAt": "2026-12-15T00:00:00.000Z"
}
```

Requiere `JWT_SECRET` definida en `.env` (ver `.env.example`).
