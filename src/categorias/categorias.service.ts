import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCategoriaDto } from './dto/create-categoria.dto.js';
import { UpdateCategoriaDto } from './dto/update-categoria.dto.js';

/** Códigos de error conocidos de Prisma que este servicio traduce a HTTP. */
function prismaErrorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) return undefined;
  const code = (error as { code?: unknown }).code;
  return typeof code === 'string' ? code : undefined;
}

@Injectable()
export class CategoriasService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Consultar todas las categorías
  async findAll() {
    return this.prisma.categoria.findMany({
      orderBy: {
        nombre: 'asc',
      },
    });
  }

  // Consultar una categoría por su ID
  async findOne(id: string) {
    const categoria = await this.prisma.categoria.findUnique({
      where: { id },
    });

    if (!categoria) {
      throw new NotFoundException(
        'Categoría no encontrada',
      );
    }

    return categoria;
  }

  // Crear una categoría (solo ADMIN y AGENTE)
  async create(dto: CreateCategoriaDto) {
    try {
      return await this.prisma.categoria.create({
        data: {
          nombre: dto.nombre,
          descripcion: dto.descripcion,
          activa: dto.activa ?? true,
        },
      });
    } catch (error) {
      if (prismaErrorCode(error) === 'P2002') {
        throw new ConflictException(
          'Ya existe una categoría con ese nombre',
        );
      }
      throw error;
    }
  }

  // Editar una categoría (solo ADMIN y AGENTE)
  async update(id: string, dto: UpdateCategoriaDto) {
    await this.findOne(id);

    try {
      return await this.prisma.categoria.update({
        where: { id },
        data: {
          nombre: dto.nombre,
          descripcion: dto.descripcion,
          activa: dto.activa,
        },
      });
    } catch (error) {
      const code = prismaErrorCode(error);
      if (code === 'P2002') {
        throw new ConflictException(
          'Ya existe una categoría con ese nombre',
        );
      }
      if (code === 'P2025') {
        throw new NotFoundException(
          'Categoría no encontrada',
        );
      }
      throw error;
    }
  }

  // Eliminar una categoría (solo ADMIN y AGENTE).
  // La FK Ticket.categoria usa onDelete: Restrict: si tiene tickets,
  // PostgreSQL (P2003) impide el borrado y se responde 409.
  async remove(id: string) {
    await this.findOne(id);

    try {
      return await this.prisma.categoria.delete({
        where: { id },
      });
    } catch (error) {
      const code = prismaErrorCode(error);
      if (code === 'P2003') {
        throw new ConflictException(
          'No se puede eliminar la categoría porque tiene tickets asociados',
        );
      }
      if (code === 'P2025') {
        throw new NotFoundException(
          'Categoría no encontrada',
        );
      }
      throw error;
    }
  }
}
