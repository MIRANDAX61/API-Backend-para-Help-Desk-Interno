import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { vi } from 'vitest';
import { CategoriasService } from './categorias.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('CategoriasService', () => {
  let service: CategoriasService;

  const categoriaEjemplo = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    nombre: 'Hardware',
    descripcion: 'Problemas con equipos físicos',
    activa: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const prismaMock = {
    categoria: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriasService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<CategoriasService>(CategoriasService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('debería devolver todas las categorías ordenadas por nombre', async () => {
    const categorias = [
      categoriaEjemplo,
      {
        ...categoriaEjemplo,
        id: '223e4567-e89b-12d3-a456-426614174000',
        nombre: 'Redes',
      },
    ];

    prismaMock.categoria.findMany.mockResolvedValue(categorias);

    const resultado = await service.findAll();

    expect(resultado).toEqual(categorias);
    expect(prismaMock.categoria.findMany).toHaveBeenCalledWith({
      orderBy: { nombre: 'asc' },
    });
  });

  it('debería devolver una categoría por su ID', async () => {
    prismaMock.categoria.findUnique.mockResolvedValue(categoriaEjemplo);

    const resultado = await service.findOne(categoriaEjemplo.id);

    expect(resultado).toEqual(categoriaEjemplo);
    expect(prismaMock.categoria.findUnique).toHaveBeenCalledWith({
      where: { id: categoriaEjemplo.id },
    });
  });

  it('debería lanzar NotFoundException si la categoría no existe', async () => {
    prismaMock.categoria.findUnique.mockResolvedValue(null);

    await expect(
      service.findOne('323e4567-e89b-12d3-a456-426614174000'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('debería crear una categoría correctamente', async () => {
    const dto = {
      nombre: 'Redes',
      descripcion: 'Problemas de conectividad',
    };
    prismaMock.categoria.create.mockResolvedValue({
      ...categoriaEjemplo,
      ...dto,
    });

    const resultado = await service.create(dto);

    expect(resultado.nombre).toBe('Redes');
    expect(prismaMock.categoria.create).toHaveBeenCalledWith({
      data: {
        nombre: 'Redes',
        descripcion: 'Problemas de conectividad',
        activa: true,
      },
    });
  });

  it('debería lanzar ConflictException al crear una categoría con nombre duplicado', async () => {
    prismaMock.categoria.create.mockRejectedValue({ code: 'P2002' });

    await expect(
      service.create({ nombre: 'Hardware' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('debería actualizar una categoría existente', async () => {
    const dto = {
      nombre: 'Equipos',
      descripcion: 'Hardware y periféricos',
      activa: false,
    };
    prismaMock.categoria.findUnique.mockResolvedValue(categoriaEjemplo);
    prismaMock.categoria.update.mockResolvedValue({
      ...categoriaEjemplo,
      ...dto,
    });

    const resultado = await service.update(categoriaEjemplo.id, dto);

    expect(resultado).toEqual({ ...categoriaEjemplo, ...dto });
    expect(prismaMock.categoria.update).toHaveBeenCalledWith({
      where: { id: categoriaEjemplo.id },
      data: dto,
    });
  });

  it('debería lanzar NotFoundException al actualizar una categoría inexistente', async () => {
    prismaMock.categoria.findUnique.mockResolvedValue(null);

    await expect(
      service.update('323e4567-e89b-12d3-a456-426614174000', {
        nombre: 'Otra',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(prismaMock.categoria.update).not.toHaveBeenCalled();
  });

  it('debería lanzar ConflictException al actualizar con un nombre ya usado', async () => {
    prismaMock.categoria.findUnique.mockResolvedValue(categoriaEjemplo);
    prismaMock.categoria.update.mockRejectedValue({ code: 'P2002' });

    await expect(
      service.update(categoriaEjemplo.id, { nombre: 'Redes' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('debería eliminar una categoría sin tickets asociados', async () => {
    prismaMock.categoria.findUnique.mockResolvedValue(categoriaEjemplo);
    prismaMock.categoria.delete.mockResolvedValue(categoriaEjemplo);

    const resultado = await service.remove(categoriaEjemplo.id);

    expect(resultado).toEqual(categoriaEjemplo);
    expect(prismaMock.categoria.delete).toHaveBeenCalledWith({
      where: { id: categoriaEjemplo.id },
    });
  });

  it('debería lanzar NotFoundException al eliminar una categoría inexistente', async () => {
    prismaMock.categoria.findUnique.mockResolvedValue(null);

    await expect(
      service.remove('323e4567-e89b-12d3-a456-426614174000'),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(prismaMock.categoria.delete).not.toHaveBeenCalled();
  });

  it('debería lanzar ConflictException al eliminar una categoría con tickets asociados', async () => {
    prismaMock.categoria.findUnique.mockResolvedValue(categoriaEjemplo);
    prismaMock.categoria.delete.mockRejectedValue({ code: 'P2003' });

    await expect(
      service.remove(categoriaEjemplo.id),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
