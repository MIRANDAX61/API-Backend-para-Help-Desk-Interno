import { JwtModule } from '@nestjs/jwt';

/**
 * Configuración compartida de JWT para los módulos Auth y Users.
 * El secreto vive en variables de entorno, nunca en el código.
 */
export const JwtAuthModule = JwtModule.registerAsync({
  useFactory: () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error(
        'JWT_SECRET no está definida. Revisa el archivo .env',
      );
    }
    const parsedExpires = Number(process.env.JWT_EXPIRES_IN);
    return {
      secret,
      signOptions: {
        expiresIn:
          Number.isFinite(parsedExpires) && parsedExpires > 0
            ? parsedExpires
            : 86400, // segundos (1 día) por defecto
      },
    };
  },
});
