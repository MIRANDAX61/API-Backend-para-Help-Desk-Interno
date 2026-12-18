
import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import { vi } from 'vitest';

import { ComentariosController } from './comentarios.controller.js';
import { ComentariosService } from './comentarios.service.js';
import { ROLES_KEY } from '../auth/decorators/roles.decorator.js';


describe('ComentariosController', () => {
  let controller: ComentariosController;

  const ticketId = '123e4567-e89b-12d3-a456-426614174000';

  const comentariosServiceMock = {
    crear: vi.fn(),
    listarPorTicket: vi.fn(),
  };

  const reflector = new Reflector();

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ComentariosController],
      providers: [
        {
          provide: ComentariosService,
          useValue: comentariosServiceMock,
        },
      ],
    }).compile();

    controller = module.get<ComentariosController>(
      ComentariosController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('debería permitir comentar a EMPLEADO y AGENTE', () => {
    expect(
      reflector.get(ROLES_KEY, ComentariosController.prototype.crear),
    ).toEqual(['EMPLEADO', 'AGENTE']);
  });

  it('debería enviar al servicio el autor autenticado y solamente el texto', async () => {
    const usuario = {
      id: '223e4567-e89b-12d3-a456-426614174000',
      rol: 'EMPLEADO',
    };

    const dto = {
      texto: 'Estoy aportando información.',
      autorId: '999e4567-e89b-12d3-a456-426614174000',
      createdAt: '2020-01-01T00:00:00.000Z',
    };

    const respuesta = {
      id: '323e4567-e89b-12d3-a456-426614174000',
      texto: dto.texto,
      ticketId,
      autorId: usuario.id,
    };

    comentariosServiceMock.crear.mockResolvedValue(respuesta);

    const resultado = await controller.crear(
      ticketId,
      dto,
      usuario,
    );

    expect(resultado).toEqual(respuesta);

    expect(comentariosServiceMock.crear).toHaveBeenCalledWith(
      ticketId,
      usuario.id,
      usuario.rol,
      dto.texto,
    );
  });
});
