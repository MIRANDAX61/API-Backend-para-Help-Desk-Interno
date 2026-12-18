import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { NotificacionesService } from '../notificaciones/notificaciones.service.js';

@Injectable()
export class ComentariosService {
  private readonly logger = new Logger(ComentariosService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificaciones: NotificacionesService,
  ) {}

  private readonly include = {
    autor: { select: { id: true, nombre: true, rol: true } },
  };

  async crear(
    ticketId: string,
    autorId: string,
    rol: string,
    texto: string,
  ) {
    // 1. Verificar que el ticket exista.
    const ticket = await this.prisma.ticket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new NotFoundException('El ticket no existe');
    }

    // 2. Un empleado solamente puede comentar sus propios tickets.
    if (rol === 'EMPLEADO' && ticket.creadorId !== autorId) {
      throw new ForbiddenException(
        'No puedes comentar en un ticket que no te pertenece',
      );
    }

    // 3. Crear el comentario antes de intentar enviar notificaciones.
    const comentario = await this.prisma.comentario.create({
      data: {
        ticketId,
        autorId,
        texto,
      },
      include: this.include,
    });

    // 4. Identificar a los interesados: creador y agente asignado.
    const interesados = new Set<string>([ticket.creadorId]);

    if (ticket.agenteId) {
      interesados.add(ticket.agenteId);
    }

    // El autor nunca debe recibir su propia notificación.
    interesados.delete(autorId);

    // 5. Enviar notificaciones sin interrumpir la creación del comentario.
    for (const usuarioId of interesados) {
      try {
        await this.notificaciones.crear({
          usuarioId,
          ticketId,
          tipo: 'NUEVO_COMENTARIO',
          mensaje: `Hay un nuevo comentario en el ticket "${ticket.titulo}".`,
        });
      } catch (error) {
        const detalle =
          error instanceof Error ? error.message : String(error);

        this.logger.warn(
          `No se pudo notificar al usuario ${usuarioId}: ${detalle}`,
        );
      }
    }

    return comentario;
  }

  async listarPorTicket(ticketId: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new NotFoundException('El ticket no existe');
    }

    return this.prisma.comentario.findMany({
      where: { ticketId },
      include: this.include,
      orderBy: { createdAt: 'asc' },
    });
  }
}