
import {
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';

interface UsuarioAutenticado {
  id: string;
  email: string;
  rol: string;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): UsuarioAutenticado => {
    const request = ctx
      .switchToHttp()
      .getRequest<{ user: UsuarioAutenticado }>();

    return request.user;
  },
);
