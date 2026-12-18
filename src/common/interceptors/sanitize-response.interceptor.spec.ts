import { CallHandler, ExecutionContext } from '@nestjs/common';
import { firstValueFrom, of } from 'rxjs';
import { SanitizeResponseInterceptor } from './sanitize-response.interceptor.js';

describe('SanitizeResponseInterceptor', () => {
  const interceptor = new SanitizeResponseInterceptor();
  const context = {} as ExecutionContext;

  const responder = (data: unknown): CallHandler => ({
    handle: () => of(data),
  });

  const ejecutar = (data: unknown) =>
    firstValueFrom(interceptor.intercept(context, responder(data)));

  it('elimina contraseñas, hashes y secretos en objetos y arreglos anidados', async () => {
    const fecha = new Date('2026-12-18T00:00:00.000Z');
    const resultado = await ejecutar({
      id: '1',
      email: 'maria@ejemplo.com',
      passwordHash: '$2b$10$hash',
      password: 'secreta',
      password_hash: 'hash2',
      access_token: 'jwt-valido',
      perfil: {
        nombre: 'María',
        contrasena: 'otra',
        api_key: 'llave',
        secreto: 'oculto',
      },
      usuarios: [
        { id: '2', rol: 'AGENTE', passwordHash: 'hash3', hashedPassword: 'x' },
      ],
      createdAt: fecha,
    });

    expect(resultado).toEqual({
      id: '1',
      email: 'maria@ejemplo.com',
      access_token: 'jwt-valido',
      perfil: { nombre: 'María' },
      usuarios: [{ id: '2', rol: 'AGENTE' }],
      createdAt: fecha,
    });
    expect(resultado).not.toHaveProperty('passwordHash');
    expect(resultado).not.toHaveProperty('password');
    expect(resultado).not.toHaveProperty('password_hash');
  });

  it('deja intactos los valores primitivos, null y undefined', async () => {
    await expect(ejecutar('texto')).resolves.toBe('texto');
    await expect(ejecutar(123)).resolves.toBe(123);
    await expect(ejecutar(null)).resolves.toBeNull();
    await expect(ejecutar(undefined)).resolves.toBeUndefined();
  });
});
