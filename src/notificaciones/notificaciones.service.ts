import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { TipoNotificacion } from '../generated/prisma/enums.js';

@Injectable()
export class NotificacionesService {
  constructor(private readonly prisma: PrismaService) {}

  crear(params: {
    usuarioId: string;
    ticketId: string;
    tipo: TipoNotificacion;
    mensaje: string;
  }) {
    return this.prisma.notificacion.create({
      data: {
        usuarioId: params.usuarioId,
        ticketId: params.ticketId,
        tipo: params.tipo,
        mensaje: params.mensaje,
      },
    });
  }

  listarMias(usuarioId: string) {
    return this.prisma.notificacion.findMany({
      where: { usuarioId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async marcarLeida(id: string, usuarioId: string) {
    const noti = await this.prisma.notificacion.findUnique({ where: { id } });
    if (!noti || noti.usuarioId !== usuarioId) {
      throw new NotFoundException('Notificación no encontrada');
    }
    return this.prisma.notificacion.update({
      where: { id },
      data: { leida: true },
    });
  }
}
