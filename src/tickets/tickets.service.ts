import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { NotificacionesService } from '../notificaciones/notificaciones.service.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { EstadoTicket } from '../generated/prisma/enums.js';

export interface UsuarioSolicitante {
  id: string;
  rol: string;
}

@Injectable()
export class TicketsService {
  private readonly logger = new Logger(TicketsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificaciones: NotificacionesService, // 👈 nuevo
  ) {}

  private readonly include = {
    categoria: { select: { id: true, nombre: true } },
    creador: { select: { id: true, nombre: true, email: true } },
    agente: { select: { id: true, nombre: true, email: true } },
  };

  // La notificación es un efecto secundario: si falla (BD o correo),
  // la operación principal sobre el ticket debe completarse igual.
  private async notificar(
    params: Parameters<NotificacionesService['crear']>[0],
  ) {
    try {
      await this.notificaciones.crear(params);
    } catch (error) {
      const detalle = error instanceof Error ? error.message : String(error);
      this.logger.warn(`No se pudo crear la notificación: ${detalle}`);
    }
  }

  async create(dto: CreateTicketDto, creadorId: string) {
    const categoria = await this.prisma.categoria.findUnique({
      where: { id: dto.categoriaId },
    });
    if (!categoria) throw new NotFoundException('La categoría no existe');

    const ticket = await this.prisma.ticket.create({
      data: {
        titulo: dto.titulo,
        descripcion: dto.descripcion,
        categoriaId: dto.categoriaId,
        creadorId,
        prioridad: dto.prioridad ?? 'MEDIA',
      },
      include: this.include,
    });

    // 🔔 avisa al creador que su ticket se creó
    await this.notificar({
      usuarioId: creadorId,
      ticketId: ticket.id,
      tipo: 'TICKET_CREADO',
      mensaje: `Tu ticket "${ticket.titulo}" fue creado.`,
    });

    return ticket;
  }

  // EMPLEADO solo ve sus propios tickets; ADMIN y AGENTE ven todos.
  // La regla sale del usuario autenticado (JWT), nunca de un filtro de la URL.
  findAll(usuario: UsuarioSolicitante) {
    if (usuario.rol === 'EMPLEADO') {
      return this.findMisTickets(usuario.id);
    }

    return this.prisma.ticket.findMany({
      include: this.include,
      orderBy: { createdAt: 'desc' },
    });
  }

  findMisTickets(creadorId: string) {
    return this.prisma.ticket.findMany({
      where: { creadorId },
      include: this.include,
      orderBy: { createdAt: 'desc' },
    });
  }

  private async getTicketOrThrow(id: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      include: this.include,
    });
    if (!ticket) throw new NotFoundException('Ticket no encontrado');
    return ticket;
  }

  // ADMIN y AGENTE pueden consultar cualquier ticket por ID.
  // Un EMPLEADO que pida el ticket de otra persona recibe 404,
  // igual que si el ticket no existiera (no se revela que existe).
  async findOne(id: string, usuario: UsuarioSolicitante) {
    const ticket = await this.getTicketOrThrow(id);

    if (usuario.rol === 'EMPLEADO' && ticket.creadorId !== usuario.id) {
      throw new NotFoundException('Ticket no encontrado');
    }

    return ticket;
  }

  async cambiarEstado(id: string, estado: EstadoTicket) {
    await this.getTicketOrThrow(id);
    const ticket = await this.prisma.ticket.update({
      where: { id },
      data: { estado },
      include: this.include,
    });

    // 🔔 avisa al creador que cambió el estado
    await this.notificar({
      usuarioId: ticket.creadorId,
      ticketId: ticket.id,
      tipo: 'ESTADO_CAMBIADO',
      mensaje: `El estado de tu ticket "${ticket.titulo}" cambió a ${estado}.`,
    });

    return ticket;
  }

  async asignarAgente(id: string, agenteId: string) {
    await this.getTicketOrThrow(id);
    const agente = await this.prisma.usuario.findUnique({
      where: { id: agenteId },
    });
    if (!agente) throw new NotFoundException('El agente no existe');
    if (agente.rol !== 'AGENTE' && agente.rol !== 'ADMIN') {
      throw new BadRequestException(
        'Solo se puede asignar a un usuario AGENTE',
      );
    }

    const ticket = await this.prisma.ticket.update({
      where: { id },
      data: { agenteId },
      include: this.include,
    });

    // 🔔 avisa al agente que le asignaron el ticket
    await this.notificar({
      usuarioId: agenteId,
      ticketId: ticket.id,
      tipo: 'TICKET_ASIGNADO',
      mensaje: `Te asignaron el ticket "${ticket.titulo}".`,
    });

    return ticket;
  }
}
