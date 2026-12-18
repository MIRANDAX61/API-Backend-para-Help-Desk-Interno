import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

const CAMPOS_SENSIBLES = new Set([
  'password',
  'passwordhash',
  'passwd',
  'contrasena',
  'contraseña',
  'secret',
  'secreto',
  'apikey',
  'privatekey',
]);

@Injectable()
export class SanitizeResponseInterceptor implements NestInterceptor {
  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    return next.handle().pipe(map((respuesta) => this.sanitizar(respuesta)));
  }

  private sanitizar(valor: unknown): unknown {
    if (Array.isArray(valor)) {
      return valor.map((elemento) => this.sanitizar(elemento));
    }
    if (
      valor === null ||
      typeof valor !== 'object' ||
      valor instanceof Date ||
      Buffer.isBuffer(valor)
    ) {
      return valor;
    }

    const limpio: Record<string, unknown> = {};
    for (const [clave, contenido] of Object.entries(valor)) {
      if (this.esCampoSensible(clave)) continue;
      limpio[clave] = this.sanitizar(contenido);
    }
    return limpio;
  }

  private esCampoSensible(clave: string): boolean {
    const normalizada = clave.toLowerCase().replace(/[_-]/g, '');
    return (
      CAMPOS_SENSIBLES.has(normalizada) ||
      /password|passwd|contrasena|contraseña/.test(normalizada)
    );
  }
}
