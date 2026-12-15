import { UnauthorizedException } from '@nestjs/common';
import { UsersService } from './users.service.js';

const profile = {
  id: 'user-1',
  nombre: 'Ana',
  email: 'ana@ejemplo.com',
  rol: 'EMPLEADO',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('UsersService.getProfile', () => {
  it('devuelve los datos del usuario, incluido el rol y sin contraseña', async () => {
    const findUnique = vi.fn().mockResolvedValue(profile);
    const service = new UsersService({ usuario: { findUnique } } as never);

    const result = await service.getProfile('user-1');

    expect(result).toEqual(profile);
    expect(result).not.toHaveProperty('passwordHash');
    expect(result).not.toHaveProperty('password');
    // La consulta selecciona campos públicos: el hash ni siquiera se pide a la BD.
    const args = findUnique.mock.calls[0][0] as {
      select: Record<string, boolean>;
    };
    expect(args.select.passwordHash).toBeUndefined();
  });

  it('rechaza si el usuario del token ya no existe', async () => {
    const service = new UsersService({
      usuario: { findUnique: vi.fn().mockResolvedValue(null) },
    } as never);

    await expect(service.getProfile('no-existe')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
