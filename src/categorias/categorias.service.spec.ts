
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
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
});
