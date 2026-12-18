
import { Test, TestingModule } from '@nestjs/testing';
import {
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { vi } from 'vitest';

import { ComentariosService } from './comentarios.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { NotificacionesService } from '../notificaciones/notificaciones.service.js';

describe('ComentariosService', () => {
  let service: ComentariosService;

  const ticketId = '123e4567-e89b-12d3-a456-426614174000';
  const empleadoId = '223e4567-e89b-12d3-a456-426614174000';
  const agenteId = '323e4567-e89b-12d3-a456-426614174000';
  const otroEmpleadoId = '423e4567-e89b-12d3-a456-426614174000';

  const prismaMock = {
    ticket: {
      findUnique: vi.fn(),
    },
    comentario: {
      create: vi.fn(),
      findMany: vi.fn(),
    },
  };

  const notificacionesMock = {
    crear: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ComentariosService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: NotificacionesService,
          useValue: notificacionesMock,
        },
      ],
    }).compile();

    service = module.get<ComentariosService>(ComentariosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // US-15: El agente puede comentar y se notifica al empleado.
  it('debería permitir que un AGENTE comente un ticket', async () => {
    const texto = 'Estoy revisando el problema.';

    prismaMock.ticket.findUnique.mockResolvedValue({
      id: ticketId,
      titulo: 'Problema de hardware',
      creadorId: empleadoId,
      agenteId,
    });

    const comentario = {
      id: '523e4567-e89b-12d3-a456-426614174000',
      texto,
      ticketId,
      autorId: agenteId,
    };

    prismaMock.comentario.create.mockResolvedValue(comentario);

    const resultado = await service.crear(
      ticketId,
      agenteId,
      'AGENTE',
      texto,
    );

    expect(resultado).toEqual(comentario);

    expect(prismaMock.comentario.create).toHaveBeenCalledWith({
      data: {
        ticketId,
        autorId: agenteId,
        texto,
      },
      include: {
        autor: {
          select: {
            id: true,
            nombre: true,
            rol: true,
          },
        },
      },
    });

    // US-20: Se notifica al creador, pero no al agente que comentó.
    expect(notificacionesMock.crear).toHaveBeenCalledTimes(1);
    expect(notificacionesMock.crear).toHaveBeenCalledWith(
      expect.objectContaining({
        usuarioId: empleadoId,
        ticketId,
        tipo: 'NUEVO_COMENTARIO',
      }),
    );
  });

  // US-15 + US-20: El empleado puede comentar su ticket y se notifica al agente.
  it('debería permitir que un EMPLEADO comente su propio ticket', async () => {
    const texto = 'Añado información sobre mi problema.';

    prismaMock.ticket.findUnique.mockResolvedValue({
      id: ticketId,
      titulo: 'Problema de hardware',
      creadorId: empleadoId,
      agenteId,
    });

    const comentario = {
      id: '623e4567-e89b-12d3-a456-426614174000',
      texto,
      ticketId,
      autorId: empleadoId,
    };

    prismaMock.comentario.create.mockResolvedValue(comentario);

    const resultado = await service.crear(
      ticketId,
      empleadoId,
      'EMPLEADO',
      texto,
    );

    expect(resultado).toEqual(comentario);

    expect(prismaMock.comentario.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          ticketId,
          autorId: empleadoId,
          texto,
        },
      }),
    );

    // US-20: Se notifica al agente asignado, no al empleado que comentó.
    expect(notificacionesMock.crear).toHaveBeenCalledTimes(1);
    expect(notificacionesMock.crear).toHaveBeenCalledWith(
      expect.objectContaining({
        usuarioId: agenteId,
        ticketId,
        tipo: 'NUEVO_COMENTARIO',
      }),
    );
  });

  // US-15: Un empleado no puede comentar tickets ajenos.
  it('debería impedir que un EMPLEADO comente un ticket ajeno', async () => {
    prismaMock.ticket.findUnique.mockResolvedValue({
      id: ticketId,
      creadorId: otroEmpleadoId,
    });

    await expect(
      service.crear(
        ticketId,
        empleadoId,
        'EMPLEADO',
        'Comentario no permitido',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(prismaMock.comentario.create).not.toHaveBeenCalled();
    expect(notificacionesMock.crear).not.toHaveBeenCalled();
  });

  it('debería rechazar comentarios en tickets inexistentes', async () => {
    prismaMock.ticket.findUnique.mockResolvedValue(null);

    await expect(
      service.crear(
        ticketId,
        empleadoId,
        'EMPLEADO',
        'Comentario de prueba',
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prismaMock.comentario.create).not.toHaveBeenCalled();
    expect(notificacionesMock.crear).not.toHaveBeenCalled();
  });

  // US-20: Un fallo de notificación no debe impedir guardar el comentario.
  it('debería conservar el comentario si falla la notificación', async () => {
    const texto = 'Estoy revisando el problema.';

    const comentario = {
      id: '723e4567-e89b-12d3-a456-426614174000',
      texto,
      ticketId,
      autorId: agenteId,
    };

    prismaMock.ticket.findUnique.mockResolvedValue({
      id: ticketId,
      titulo: 'Problema de hardware',
      creadorId: empleadoId,
      agenteId,
    });

    prismaMock.comentario.create.mockResolvedValue(comentario);

    notificacionesMock.crear.mockRejectedValueOnce(
      new Error('Error de conexión SMTP'),
    );

    const resultado = await service.crear(
      ticketId,
      agenteId,
      'AGENTE',
      texto,
    );

    expect(resultado).toEqual(comentario);
    expect(prismaMock.comentario.create).toHaveBeenCalledTimes(1);
    expect(notificacionesMock.crear).toHaveBeenCalledTimes(1);
  });
});
