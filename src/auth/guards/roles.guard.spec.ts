import {
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard.js';

function makeContext(usuario?: { rol: string }) {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user: usuario }),
    }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  const getAllAndOverride = vi.fn();
  const guard = new RolesGuard({
    getAllAndOverride,
  } as unknown as Reflector);

  beforeEach(() => getAllAndOverride.mockReset());

  it('permite el acceso cuando la ruta no exige roles', () => {
    getAllAndOverride.mockReturnValue(undefined);

    expect(
      guard.canActivate(makeContext({ rol: 'EMPLEADO' })),
    ).toBe(true);
  });

  it('permite a ADMIN y AGENTE en rutas internas', () => {
    getAllAndOverride.mockReturnValue(['ADMIN', 'AGENTE']);

    expect(guard.canActivate(makeContext({ rol: 'ADMIN' }))).toBe(true);
    expect(guard.canActivate(makeContext({ rol: 'AGENTE' }))).toBe(true);
  });

  it('rechaza con 403 a EMPLEADO en rutas internas', () => {
    getAllAndOverride.mockReturnValue(['ADMIN', 'AGENTE']);

    expect(() =>
      guard.canActivate(makeContext({ rol: 'EMPLEADO' })),
    ).toThrow(ForbiddenException);
  });

  it('rechaza con 403 cuando no hay usuario autenticado', () => {
    getAllAndOverride.mockReturnValue(['ADMIN', 'AGENTE']);

    expect(() => guard.canActivate(makeContext())).toThrow(
      ForbiddenException,
    );
  });
});
