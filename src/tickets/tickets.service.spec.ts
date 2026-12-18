import { Test, TestingModule } from '@nestjs/testing';
import { Logger, NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import { TicketsService } from './tickets.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { NotificacionesService } from '../notificaciones/notificaciones.service.js';
import { EstadoTicket } from '../generated/prisma/enums.js';

describe('TicketsService', () => {
  let service: TicketsService;

  const includeEsperado = {
    categoria: { select: { id: true, nombre: true } },
    creador: { select: { id: true, nombre: true, email: true } },
    agente: { select: { id: true, nombre: true, email: true } },
  };

  const ticketDeMaria = {
    id: '11111111-1111-4111-8111-111111111111',
    titulo: 'No funciona la impresora',
    descripcion: 'No imprime desde ayer',
    estado: 'ABIERTO',
    prioridad: 'ALTA',
    categoriaId: '22222222-2222-4222-8222-222222222222',
    creadorId: '33333333-3333-4333-8333-333333333333',
    agenteId: null,
    categoria: {
      id: '22222222-2222-4222-8222-222222222222',
      nombre: 'Hardware',
    },
    creador: {
      id: '33333333-3333-4333-8333-333333333333',
      nombre: 'María',
      email: 'maria@ejemplo.com',
    },
    agente: null,
  };

  const ticketAsignado = {
    ...ticketDeMaria,
    id: '44444444-4444-4444-8444-444444444444',
    agenteId: '55555555-5555-4555-8555-555555555555',
    agente: {
      id: '55555555-5555-4555-8555-555555555555',
      nombre: 'Ana',
      email: 'ana@ejemplo.com',
    },
  };

  const prismaMock = {
    ticket: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    categoria: { findUnique: vi.fn() },
    usuario: { findUnique: vi.fn() },
  };

  const notificacionesMock = {
    crear: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TicketsService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: NotificacionesService, useValue: notificacionesMock },
      ],
    }).compile();

    service = module.get<TicketsService>(TicketsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('un EMPLEADO solo recibe los tickets que él creó', async () => {
      const empleado = { id: ticketDeMaria.creadorId, rol: 'EMPLEADO' };
      prismaMock.ticket.findMany.mockResolvedValue([ticketDeMaria]);

      const resultado = await service.findAll(empleado);

      expect(resultado).toEqual([ticketDeMaria]);
      expect(prismaMock.ticket.findMany).toHaveBeenCalledWith({
        where: { creadorId: empleado.id },
        include: includeEsperado,
        orderBy: { createdAt: 'desc' },
      });
    });

    it.each(['ADMIN', 'AGENTE'])(
      'un usuario %s recibe todos los tickets del sistema',
      async (rol) => {
        prismaMock.ticket.findMany.mockResolvedValue([
          ticketDeMaria,
          ticketAsignado,
        ]);

        const resultado = await service.findAll({ id: 'otro-id', rol });

        expect(resultado).toHaveLength(2);
        const args = prismaMock.ticket.findMany.mock.calls[0][0] as {
          where?: unknown;
        };
        expect(args.where).toBeUndefined();
        expect(prismaMock.ticket.findMany).toHaveBeenCalledWith({
          include: includeEsperado,
          orderBy: { createdAt: 'desc' },
        });
      },
    );

    it('cada ticket incluye categoría, creador y agente (o null si no tiene)', async () => {
      prismaMock.ticket.findMany.mockResolvedValue([
        ticketDeMaria,
        ticketAsignado,
      ]);

      const [sinAgente, conAgente] = await service.findAll({
        id: 'admin-id',
        rol: 'ADMIN',
      });

      expect(sinAgente.categoria.nombre).toBe('Hardware');
      expect(sinAgente.creador.nombre).toBe('María');
      expect(sinAgente.agente).toBeNull();
      expect(conAgente.agente?.nombre).toBe('Ana');
    });
  });

  describe('findOne', () => {
    it('un EMPLEADO puede consultar su propio ticket', async () => {
      const empleado = { id: ticketDeMaria.creadorId, rol: 'EMPLEADO' };
      prismaMock.ticket.findUnique.mockResolvedValue(ticketDeMaria);

      const resultado = await service.findOne(ticketDeMaria.id, empleado);

      expect(resultado).toEqual(ticketDeMaria);
      expect(prismaMock.ticket.findUnique).toHaveBeenCalledWith({
        where: { id: ticketDeMaria.id },
        include: includeEsperado,
      });
    });

    it('un EMPLEADO no obtiene el ticket de otra persona', async () => {
      prismaMock.ticket.findUnique.mockResolvedValue(ticketDeMaria);

      await expect(
        service.findOne(ticketDeMaria.id, {
          id: 'otro-empleado',
          rol: 'EMPLEADO',
        }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it.each(['ADMIN', 'AGENTE'])(
      'un usuario %s puede consultar cualquier ticket por ID',
      async (rol) => {
        prismaMock.ticket.findUnique.mockResolvedValue(ticketDeMaria);

        const resultado = await service.findOne(ticketDeMaria.id, {
          id: 'otro-usuario',
          rol,
        });

        expect(resultado).toEqual(ticketDeMaria);
      },
    );

    it('devuelve 404 si el ticket no existe', async () => {
      prismaMock.ticket.findUnique.mockResolvedValue(null);

      await expect(
        service.findOne('66666666-6666-4666-8666-666666666666', {
          id: 'admin-id',
          rol: 'ADMIN',
        }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('cambiarEstado', () => {
    const ticketActualizado = {
      ...ticketDeMaria,
      estado: EstadoTicket.EN_PROCESO,
    };

    beforeEach(() => {
      prismaMock.ticket.findUnique.mockResolvedValue(ticketDeMaria);
      prismaMock.ticket.update.mockResolvedValue(ticketActualizado);
    });

    it('guarda el nuevo estado y genera una notificación de cambio de estado', async () => {
      const resultado = await service.cambiarEstado(
        ticketDeMaria.id,
        EstadoTicket.EN_PROCESO,
      );

      expect(resultado.estado).toBe(EstadoTicket.EN_PROCESO);
      expect(prismaMock.ticket.update).toHaveBeenCalledWith({
        where: { id: ticketDeMaria.id },
        data: { estado: EstadoTicket.EN_PROCESO },
        include: includeEsperado,
      });
      expect(notificacionesMock.crear).toHaveBeenCalledTimes(1);
      expect(notificacionesMock.crear).toHaveBeenCalledWith({
        usuarioId: ticketDeMaria.creadorId,
        ticketId: ticketDeMaria.id,
        tipo: 'ESTADO_CAMBIADO',
        mensaje: `El estado de tu ticket "${ticketDeMaria.titulo}" cambió a EN_PROCESO.`,
      });
    });

    it('la notificación la recibe solo el creador del ticket, no todos los usuarios', async () => {
      await service.cambiarEstado(ticketDeMaria.id, EstadoTicket.EN_PROCESO);

      expect(notificacionesMock.crear).toHaveBeenCalledTimes(1);
      const [notificacion] = notificacionesMock.crear.mock.calls[0] as [
        { usuarioId: string },
      ];
      expect(notificacion.usuarioId).toBe(ticketDeMaria.creadorId);
    });

    it('si la notificación falla, el cambio de estado igual queda guardado', async () => {
      const warn = vi
        .spyOn(Logger.prototype, 'warn')
        .mockImplementation(() => undefined);
      notificacionesMock.crear.mockRejectedValueOnce(
        new Error('SMTP no disponible'),
      );

      const resultado = await service.cambiarEstado(
        ticketDeMaria.id,
        EstadoTicket.EN_PROCESO,
      );

      expect(prismaMock.ticket.update).toHaveBeenCalledWith({
        where: { id: ticketDeMaria.id },
        data: { estado: EstadoTicket.EN_PROCESO },
        include: includeEsperado,
      });
      expect(resultado.estado).toBe(EstadoTicket.EN_PROCESO);
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('SMTP no disponible'),
      );
      warn.mockRestore();
    });

    it('devuelve 404 y no actualiza ni notifica si el ticket no existe', async () => {
      prismaMock.ticket.findUnique.mockResolvedValue(null);

      await expect(
        service.cambiarEstado(
          '66666666-6666-4666-8666-666666666666',
          EstadoTicket.EN_PROCESO,
        ),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(prismaMock.ticket.update).not.toHaveBeenCalled();
      expect(notificacionesMock.crear).not.toHaveBeenCalled();
    });
  });
});
