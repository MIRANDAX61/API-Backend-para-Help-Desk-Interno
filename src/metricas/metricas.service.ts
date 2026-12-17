import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { EstadoTicket, Prioridad } from '../generated/prisma/enums.js';

@Injectable()
export class MetricasService {
  constructor(private readonly prisma: PrismaService) {}

  async obtenerResumen() {
    const [
      total,
      sinAsignar,
      porEstadoRaw,
      porPrioridadRaw,
      porCategoriaRaw,
      categorias,
    ] = await Promise.all([
      this.prisma.ticket.count(),
      this.prisma.ticket.count({ where: { agenteId: null } }),
      this.prisma.ticket.groupBy({ by: ['estado'], _count: { _all: true } }),
      this.prisma.ticket.groupBy({ by: ['prioridad'], _count: { _all: true } }),
      this.prisma.ticket.groupBy({
        by: ['categoriaId'],
        _count: { _all: true },
      }),
      this.prisma.categoria.findMany({ select: { id: true, nombre: true } }),
    ]);

    const porEstado = this.contarPor(
      Object.values(EstadoTicket),
      porEstadoRaw,
      'estado',
    );
    const porPrioridad = this.contarPor(
      Object.values(Prioridad),
      porPrioridadRaw,
      'prioridad',
    );

    const nombrePorId = new Map(categorias.map((c) => [c.id, c.nombre]));
    const porCategoria = porCategoriaRaw.map((g) => ({
      categoria: nombrePorId.get(g.categoriaId) ?? 'Desconocida',
      total: g._count._all,
    }));

    return { total, sinAsignar, porEstado, porPrioridad, porCategoria };
  }

  private contarPor(claves: string[], filas: any[], campo: string) {
    const base: Record<string, number> = {};
    for (const clave of claves) base[clave] = 0;
    for (const fila of filas) base[fila[campo]] = fila._count._all;
    return base;
  }
}
