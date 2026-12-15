import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard.js';

type FakeRequest = {
  headers: Record<string, string | undefined>;
  user?: unknown;
};

function makeContext(request: FakeRequest) {
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe('JwtAuthGuard', () => {
  const verifyAsync = vi.fn();
  const guard = new JwtAuthGuard({ verifyAsync } as never);

  beforeEach(() => verifyAsync.mockReset());

  it('rechaza sin header Authorization', async () => {
    await expect(
      guard.canActivate(makeContext({ headers: {} })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rechaza con token inválido', async () => {
    const throwingGuard = new JwtAuthGuard({
      verifyAsync: async () => {
        throw new Error('invalid signature');
      },
    } as never);
    await expect(
      throwingGuard.canActivate(
        makeContext({ headers: { authorization: 'Bearer basura' } }),
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('acepta un JWT válido y deja el usuario en la request', async () => {
    verifyAsync.mockResolvedValue({
      sub: 'user-1',
      email: 'ana@ejemplo.com',
      rol: 'AGENTE',
    });
    const request: FakeRequest = {
      headers: { authorization: 'Bearer token-valido' },
    };

    await expect(guard.canActivate(makeContext(request))).resolves.toBe(true);
    expect(request.user).toEqual({
      sub: 'user-1',
      email: 'ana@ejemplo.com',
      rol: 'AGENTE',
    });
  });
});
