process.env.JWT_SECRET ??= 'secreto-de-prueba-e2e';

import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

type StoredUser = {
  id: string;
  nombre: string;
  email: string;
  passwordHash: string;
  rol: string;
  createdAt: Date;
  updatedAt: Date;
};

/** Prisma en memoria: alcanza para probar el flujo HTTP sin base real. */
function createFakePrisma() {
  const users: StoredUser[] = [];
  const pick = (user: StoredUser, select?: Record<string, boolean>) => {
    if (!select) return { ...user };
    return Object.fromEntries(
      Object.keys(select)
        .filter((key) => select[key])
        .map((key) => [key, user[key as keyof StoredUser]]),
    );
  };
  return {
    usuario: {
      create: vi.fn(async ({ data }: { data: Omit<StoredUser, 'id' | 'rol' | 'createdAt' | 'updatedAt'> }) => {
        const user: StoredUser = {
          ...data,
          id: crypto.randomUUID(),
          rol: 'EMPLEADO',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        users.push(user);
        return pick(user, {
          id: true, nombre: true, email: true, rol: true,
          createdAt: true, updatedAt: true,
        });
      }),
      findUnique: vi.fn(
        async ({ where, select }: { where: { id?: string; email?: string }; select?: Record<string, boolean> }) => {
          const user = users.find(
            (u) => u.id === where.id || u.email === where.email,
          );
          return user ? pick(user, select) : null;
        },
      ),
    },
    $connect: vi.fn(),
    $disconnect: vi.fn(),
  };
}

describe('Perfil del usuario (e2e)', () => {
  let app: INestApplication<App>;
  let accessToken: string;
  let userId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(createFakePrisma())
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('registra un usuario y obtiene su token', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ nombre: 'Ana', email: 'ana@ejemplo.com', password: 'secreta123' })
      .expect(201);

    accessToken = res.body.accessToken;
    userId = res.body.user.id;
    expect(accessToken).toBeTypeOf('string');
    expect(res.body.user.rol).toBe('EMPLEADO');
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });

  it('con JWT válido devuelve mis datos, incluido el rol, sin contraseña', async () => {
    const res = await request(app.getHttpServer())
      .get('/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(res.body.id).toBe(userId);
    expect(res.body.email).toBe('ana@ejemplo.com');
    expect(res.body.rol).toBe('EMPLEADO');
    expect(res.body).not.toHaveProperty('passwordHash');
    expect(res.body).not.toHaveProperty('password');
  });

  it('sin token la petición se rechaza con 401', async () => {
    await request(app.getHttpServer()).get('/users/me').expect(401);
  });

  it('con token inválido la petición se rechaza con 401', async () => {
    await request(app.getHttpServer())
      .get('/users/me')
      .set('Authorization', 'Bearer token-basura')
      .expect(401);
  });
});
