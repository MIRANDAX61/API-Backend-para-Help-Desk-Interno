import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { NotificacionesService } from '../notificaciones/notificaciones.service.js';

@Injectable()
export class ComentariosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificaciones: NotificacionesService,
  ) {}

  private readonly include = {
    autor: { select: { id: true, nombre: true, rol: true } },
  };

  async crear(ticketId: string, autorId: string, texto: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id: ticketId },
    });
    if (!ticket) throw new NotFoundException('El ticket no existe');

    const comentario = await this.prisma.comentario.create({
      data: { ticketId, autorId, texto },
      include: this.include,
    });

    if (ticket.creadorId !== autorId) {
      await this.notificaciones.crear({
        usuarioId: ticket.creadorId,
        ticketId,
        tipo: 'NUEVO_COMENTARIO',
        mensaje: `Hay un nuevo comentario en tu ticket "${ticket.titulo}".`,
      });
    }

    return comentario;
  }

  async listarPorTicket(ticketId: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id: ticketId },
    });
    if (!ticket) throw new NotFoundException('El ticket no existe');
    return this.prisma.comentario.findMany({
      where: { ticketId },
      include: this.include,
      orderBy: { createdAt: 'asc' },
    });
  }
}
