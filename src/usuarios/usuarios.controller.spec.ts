import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { UsuariosController } from './usuarios.controller.js';
import { UsuariosService } from './usuarios.service.js';

describe('UsuariosController', () => {
  let controller: UsuariosController;

  const usuarioEjemplo = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    nombre: 'Empleado Prueba',
    email: 'empleado@helpdesk.com',
    rol: 'EMPLEADO',
  };

  const usuariosServiceMock = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsuariosController],
      providers: [
        {
          provide: UsuariosService,
          useValue: usuariosServiceMock,
        },
      ],
    }).compile();

    controller = module.get<UsuariosController>(UsuariosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('debería consultar el perfil del usuario autenticado', async () => {
    usuariosServiceMock.findOne.mockResolvedValue(usuarioEjemplo);

    const resultado = await controller.findMe({
      id: usuarioEjemplo.id,
    });

    expect(resultado).toEqual(usuarioEjemplo);

    expect(usuariosServiceMock.findOne).toHaveBeenCalledWith(
      usuarioEjemplo.id,
    );
  });
});