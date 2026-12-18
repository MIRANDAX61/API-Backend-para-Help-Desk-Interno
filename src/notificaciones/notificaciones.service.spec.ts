
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import { NotificacionesService } from './notificaciones.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { MailService } from './mail.service.js';
import { TipoNotificacion } from '../generated/prisma/enums.js';

describe('NotificacionesService', () => {
  let service: NotificacionesService;

  const prismaMock = {
    notificacion: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    usuario: {
      findUnique: vi.fn(),
    },
  };

  const mailMock = {
    enviar: vi.fn(),
  };

  const notificacion = {
    id: '77777777-7777-4777-8777-777777777777',
    usuarioId: '33333333-3333-4333-8333-333333333333',
    ticketId: '11111111-1111-4111-8111-111111111111',
    tipo: TipoNotificacion.ESTADO_CAMBIADO,
    mensaje:
      'El estado de tu ticket "No funciona la impresora" cambió a EN_PROCESO.',
    leida: false,
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificacionesService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: MailService,
          useValue: mailMock,
        },
      ],
    }).compile();

    service = module.get<NotificacionesService>(
      NotificacionesService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('crear', () => {
    it('guarda la notificación para el usuario indicado y le envía el correo solo a él', async () => {
      prismaMock.notificacion.create.mockResolvedValue(notificacion);
      prismaMock.usuario.findUnique.mockResolvedValue({
        email: 'maria@ejemplo.com',
        nombre: 'María',
      });

      const resultado = await service.crear({
        usuarioId: notificacion.usuarioId,
        ticketId: notificacion.ticketId,
        tipo: notificacion.tipo,
        mensaje: notificacion.mensaje,
      });

      expect(resultado).toEqual(notificacion);
      expect(prismaMock.notificacion.create).toHaveBeenCalledWith({
        data: {
          usuarioId: notificacion.usuarioId,
          ticketId: notificacion.ticketId,
          tipo: notificacion.tipo,
          mensaje: notificacion.mensaje,
        },
      });
      expect(prismaMock.usuario.findUnique).toHaveBeenCalledWith({
        where: { id: notificacion.usuarioId },
        select: { email: true, nombre: true },
      });
      expect(mailMock.enviar).toHaveBeenCalledTimes(1);
      expect(mailMock.enviar).toHaveBeenCalledWith(
        'maria@ejemplo.com',
        'Notificación del Help Desk',
        `Hola María, ${notificacion.mensaje}`,
      );
    });

    it('no envía correo si el usuario destinatario no existe', async () => {
      prismaMock.notificacion.create.mockResolvedValue(notificacion);
      prismaMock.usuario.findUnique.mockResolvedValue(null);

      await service.crear({
        usuarioId: notificacion.usuarioId,
        ticketId: notificacion.ticketId,
        tipo: notificacion.tipo,
        mensaje: notificacion.mensaje,
      });

      expect(mailMock.enviar).not.toHaveBeenCalled();
    });
  });

  describe('listarMias', () => {
    it('lista solo las notificaciones del usuario autenticado', async () => {
      prismaMock.notificacion.findMany.mockResolvedValue([notificacion]);

      const resultado = await service.listarMias(notificacion.usuarioId);

      expect(resultado).toEqual([notificacion]);
      expect(prismaMock.notificacion.findMany).toHaveBeenCalledWith({
        where: { usuarioId: notificacion.usuarioId },
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('marcarLeida', () => {
    it('marca como leída una notificación del usuario autenticado', async () => {
      prismaMock.notificacion.findUnique.mockResolvedValue(notificacion);
      prismaMock.notificacion.update.mockResolvedValue({
        ...notificacion,
        leida: true,
      });

      const resultado = await service.marcarLeida(
        notificacion.id,
        notificacion.usuarioId,
      );

      expect(resultado.leida).toBe(true);
      expect(prismaMock.notificacion.update).toHaveBeenCalledWith({
        where: { id: notificacion.id },
        data: { leida: true },
      });
    });

    it('no permite marcar como leída una notificación de otro usuario', async () => {
      prismaMock.notificacion.findUnique.mockResolvedValue({
        ...notificacion,
        usuarioId: 'otro-usuario',
      });

      await expect(
        service.marcarLeida(notificacion.id, notificacion.usuarioId),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(prismaMock.notificacion.update).not.toHaveBeenCalled();
    });
  });
});
