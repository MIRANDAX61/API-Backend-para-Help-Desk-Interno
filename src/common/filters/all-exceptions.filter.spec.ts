import {
  ArgumentsHost,
  BadRequestException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { vi } from 'vitest';
import { AllExceptionsFilter } from './all-exceptions.filter.js';

describe('AllExceptionsFilter', () => {
  let filter: AllExceptionsFilter;
  let json: ReturnType<typeof vi.fn>;
  let status: ReturnType<typeof vi.fn>;
  let host: ArgumentsHost;

  const cuerpo = () => json.mock.calls[0][0];

  beforeEach(() => {
    filter = new AllExceptionsFilter();
    json = vi.fn();
    status = vi.fn().mockReturnValue({ json });
    host = {
      switchToHttp: () => ({
        getResponse: () => ({ status }),
        getRequest: () => ({
          originalUrl: '/tickets/123',
          url: '/tickets/123',
        }),
      }),
    } as unknown as ArgumentsHost;
  });

  it('normaliza una HttpException a la estructura común', () => {
    filter.catch(new NotFoundException('Ticket no encontrado'), host);

    expect(status).toHaveBeenCalledWith(404);
    expect(cuerpo()).toEqual({
      statusCode: 404,
      error: 'Not Found',
      message: 'Ticket no encontrado',
      path: '/tickets/123',
      timestamp: expect.any(String),
    });
    expect(Object.keys(cuerpo())).toEqual([
      'statusCode',
      'error',
      'message',
      'path',
      'timestamp',
    ]);
    expect(Number.isNaN(Date.parse(cuerpo().timestamp as string))).toBe(false);
  });

  it('une los mensajes de validación en un solo string', () => {
    filter.catch(
      new BadRequestException({
        statusCode: 400,
        message: [
          'email must be an email',
          'password should not be empty',
        ],
        error: 'Bad Request',
      }),
      host,
    );

    expect(status).toHaveBeenCalledWith(400);
    expect(cuerpo()).toEqual({
      statusCode: 400,
      error: 'Bad Request',
      message: 'email must be an email; password should not be empty',
      path: '/tickets/123',
      timestamp: expect.any(String),
    });
  });

  it('oculta detalles internos en errores no controlados (500)', () => {
    const logError = vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    const error = Object.assign(
      new Error(
        'Invalid `prisma.usuario.findUnique()` invocation: postgresql://user:pass@localhost/db',
      ),
      {
        code: 'P2025',
        stack:
          'Error: Invalid `prisma.usuario.findUnique()` invocation\n    at PrismaClient...',
      },
    );

    filter.catch(error, host);

    expect(status).toHaveBeenCalledWith(500);
    expect(cuerpo()).toEqual({
      statusCode: 500,
      error: 'Internal Server Error',
      message: 'Error interno del servidor',
      path: '/tickets/123',
      timestamp: expect.any(String),
    });
    expect(Object.keys(cuerpo())).toEqual([
      'statusCode',
      'error',
      'message',
      'path',
      'timestamp',
    ]);
    expect(JSON.stringify(cuerpo())).not.toMatch(
      /prisma|postgres|stack|at Prisma|P2025/i,
    );
    expect(logError).toHaveBeenCalled();
    logError.mockRestore();
  });

  it('reemplaza mensajes 4xx que parezcan detalles de la base de datos', () => {
    filter.catch(
      new BadRequestException(
        'PrismaClientKnownRequestError: Unique constraint failed on the fields: (`email`)',
      ),
      host,
    );

    expect(status).toHaveBeenCalledWith(400);
    expect(cuerpo()).toEqual({
      statusCode: 400,
      error: 'Bad Request',
      message: 'Solicitud inválida',
      path: '/tickets/123',
      timestamp: expect.any(String),
    });
    expect(JSON.stringify(cuerpo())).not.toMatch(
      /prisma|constraint|email/i,
    );
  });
});
