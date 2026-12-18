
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

  it('debería permitir que un AGENTE comente un ticket', async () => {
    const texto = 'Estoy revisando el problema.';

    prismaMock.ticket.findUnique.mockResolvedValue({
      id: ticketId,
      titulo: 'Problema de hardware',
      creadorId: empleadoId,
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

    expect(notificacionesMock.crear).toHaveBeenCalledWith(
      expect.objectContaining({
        usuarioId: empleadoId,
        ticketId,
        tipo: 'NUEVO_COMENTARIO',
      }),
    );
  });

  it('debería permitir que un EMPLEADO comente su propio ticket', async () => {
    const texto = 'Añado información sobre mi problema.';

    prismaMock.ticket.findUnique.mockResolvedValue({
      id: ticketId,
      titulo: 'Problema de hardware',
      creadorId: empleadoId,
    });

    prismaMock.comentario.create.mockResolvedValue({
      id: '623e4567-e89b-12d3-a456-426614174000',
      texto,
      ticketId,
      autorId: empleadoId,
    });

    const resultado = await service.crear(
      ticketId,
      empleadoId,
      'EMPLEADO',
      texto,
    );

    expect(resultado).toBeDefined();

    expect(prismaMock.comentario.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          ticketId,
          autorId: empleadoId,
          texto,
        },
      }),
    );

    expect(notificacionesMock.crear).not.toHaveBeenCalled();
  });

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
  });
});
