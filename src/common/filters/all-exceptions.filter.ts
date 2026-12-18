import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

interface RespuestaHttp {
  status(statusCode: number): RespuestaHttp;
  json(body: unknown): void;
}

const ERROR_POR_ESTADO: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: 'Bad Request',
  [HttpStatus.UNAUTHORIZED]: 'Unauthorized',
  [HttpStatus.FORBIDDEN]: 'Forbidden',
  [HttpStatus.NOT_FOUND]: 'Not Found',
  [HttpStatus.METHOD_NOT_ALLOWED]: 'Method Not Allowed',
  [HttpStatus.CONFLICT]: 'Conflict',
  [HttpStatus.PAYLOAD_TOO_LARGE]: 'Payload Too Large',
  [HttpStatus.UNSUPPORTED_MEDIA_TYPE]: 'Unsupported Media Type',
  [HttpStatus.UNPROCESSABLE_ENTITY]: 'Unprocessable Entity',
  [HttpStatus.TOO_MANY_REQUESTS]: 'Too Many Requests',
  [HttpStatus.INTERNAL_SERVER_ERROR]: 'Internal Server Error',
  [HttpStatus.SERVICE_UNAVAILABLE]: 'Service Unavailable',
};

const MENSAJE_POR_ESTADO: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: 'Solicitud inválida',
  [HttpStatus.UNAUTHORIZED]: 'No autorizado',
  [HttpStatus.FORBIDDEN]: 'Acceso denegado',
  [HttpStatus.NOT_FOUND]: 'Recurso no encontrado',
  [HttpStatus.METHOD_NOT_ALLOWED]: 'Método no permitido',
  [HttpStatus.CONFLICT]: 'Conflicto con el estado actual del recurso',
  [HttpStatus.UNPROCESSABLE_ENTITY]: 'Solicitud inválida',
  [HttpStatus.TOO_MANY_REQUESTS]: 'Demasiadas solicitudes',
  [HttpStatus.INTERNAL_SERVER_ERROR]: 'Error interno del servidor',
  [HttpStatus.SERVICE_UNAVAILABLE]: 'Servicio no disponible',
};

const PATRON_DETALLE_INTERNO =
  /prisma|postgres|postgresql|\bsql\b|select\s+.+\s+from|insert\s+into|update\s+.+\s+set|delete\s+from|constraint|stack\s*trace|\n\s*at\s+|file:\/\/|node_modules|econnrefused|\bP\d{4}\b/i;

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<{ originalUrl?: string; url?: string }>();
    const response = http.getResponse<RespuestaHttp>();

    const statusCode =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        exception instanceof Error ? exception.message : String(exception),
        exception instanceof Error ? exception.stack : undefined,
      );
    }

    const body = {
      statusCode,
      error: ERROR_POR_ESTADO[statusCode] ?? 'Error',
      message: this.obtenerMensajeSeguro(exception, statusCode),
      path: request.originalUrl ?? request.url ?? '',
      timestamp: new Date().toISOString(),
    };

    response.status(statusCode).json(body);
  }

  private obtenerMensajeSeguro(exception: unknown, statusCode: number): string {
    if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      return MENSAJE_POR_ESTADO[HttpStatus.INTERNAL_SERVER_ERROR];
    }
    if (!(exception instanceof HttpException)) {
      return this.mensajePorDefecto(statusCode);
    }

    const respuesta = exception.getResponse();
    const mensaje =
      typeof respuesta === 'string'
        ? respuesta.trim()
        : this.extraerMensajeDeObjeto(respuesta);

    if (!mensaje || !this.esMensajeSeguro(mensaje)) {
      return this.mensajePorDefecto(statusCode);
    }
    return mensaje;
  }

  private extraerMensajeDeObjeto(respuesta: unknown): string {
    if (!respuesta || typeof respuesta !== 'object') return '';
    const message = (respuesta as { message?: unknown }).message;
    if (typeof message === 'string') return message.trim();
    if (Array.isArray(message)) {
      return message
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
        .join('; ');
    }
    return '';
  }

  private esMensajeSeguro(mensaje: string): boolean {
    if (mensaje.length > 500) return false;
    return !PATRON_DETALLE_INTERNO.test(mensaje);
  }

  private mensajePorDefecto(statusCode: number): string {
    return MENSAJE_POR_ESTADO[statusCode] ?? 'Error en la solicitud';
  }
}
