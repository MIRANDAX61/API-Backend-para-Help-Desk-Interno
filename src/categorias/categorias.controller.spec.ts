
import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { CategoriasController } from './categorias.controller.js';
import { CategoriasService } from './categorias.service.js';

describe('CategoriasController', () => {
  let controller: CategoriasController;

  const categoriaEjemplo = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    nombre: 'Hardware',
    descripcion: 'Problemas con equipos físicos',
    activa: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const categoriasServiceMock = {
    findAll: vi.fn(),
    findOne: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoriasController],
      providers: [
        {
          provide: CategoriasService,
          useValue: categoriasServiceMock,
        },
      ],
    }).compile();

    controller = module.get<CategoriasController>(
      CategoriasController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('debería consultar todas las categorías', async () => {
    const categorias = [categoriaEjemplo];

    categoriasServiceMock.findAll.mockResolvedValue(categorias);

    const resultado = await controller.findAll();

    expect(resultado).toEqual(categorias);
    expect(categoriasServiceMock.findAll).toHaveBeenCalledTimes(1);
  });

  it('debería consultar una categoría por su ID', async () => {
    categoriasServiceMock.findOne.mockResolvedValue(categoriaEjemplo);

    const resultado = await controller.findOne(categoriaEjemplo.id);

    expect(resultado).toEqual(categoriaEjemplo);
    expect(categoriasServiceMock.findOne).toHaveBeenCalledWith(
      categoriaEjemplo.id,
    );
  });
});
