import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import { vi } from 'vitest';
import { CategoriasController } from './categorias.controller.js';
import { CategoriasService } from './categorias.service.js';
import { ROLES_KEY } from '../auth/decorators/roles.decorator.js';

function handlerDe(name: string): object {
  const descriptor = Object.getOwnPropertyDescriptor(
    CategoriasController.prototype,
    name,
  );
  return (descriptor?.value as object | undefined) ?? {};
}

describe('CategoriasController', () => {
  let controller: CategoriasController;
  const reflector = new Reflector();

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
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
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

  it('solo ADMIN puede crear, editar y eliminar categorías (no AGENTE)', () => {
    for (const handler of ['create', 'update', 'remove']) {
      expect(reflector.get(ROLES_KEY, handlerDe(handler))).toEqual(['ADMIN']);
    }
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

  it('debería crear una categoría', async () => {
    const dto = { nombre: 'Redes' };
    categoriasServiceMock.create.mockResolvedValue({
      ...categoriaEjemplo,
      ...dto,
    });

    const resultado = await controller.create(dto);

    expect(resultado.nombre).toBe('Redes');
    expect(categoriasServiceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debería actualizar una categoría', async () => {
    const dto = { nombre: 'Equipos' };
    categoriasServiceMock.update.mockResolvedValue({
      ...categoriaEjemplo,
      ...dto,
    });

    const resultado = await controller.update(categoriaEjemplo.id, dto);

    expect(resultado.nombre).toBe('Equipos');
    expect(categoriasServiceMock.update).toHaveBeenCalledWith(
      categoriaEjemplo.id,
      dto,
    );
  });

  it('debería eliminar una categoría', async () => {
    categoriasServiceMock.remove.mockResolvedValue(categoriaEjemplo);

    const resultado = await controller.remove(categoriaEjemplo.id);

    expect(resultado).toEqual(categoriaEjemplo);
    expect(categoriasServiceMock.remove).toHaveBeenCalledWith(
      categoriaEjemplo.id,
    );
  });
});
