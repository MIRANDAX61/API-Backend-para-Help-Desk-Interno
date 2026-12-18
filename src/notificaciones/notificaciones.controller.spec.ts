import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { NotificacionesController } from './notificaciones.controller.js';
import { NotificacionesService } from './notificaciones.service.js';

describe('NotificacionesController', () => {
  let controller: NotificacionesController;

  const notificacionesServiceMock = {
    listarMias: vi.fn(),
    marcarLeida: vi.fn(),
  };

  const usuario = {
    id: '33333333-3333-4333-8333-333333333333',
    email: 'empleado1@helpdesk.com',
    rol: 'EMPLEADO',
  };

  const notificacion = {
    id: '77777777-7777-4777-8777-777777777777',
    mensaje: 'Tu ticket fue creado.',
    tipo: 'TICKET_CREADO',
    leida: false,
    usuarioId: usuario.id,
    ticketId: '11111111-1111-4111-8111-111111111111',
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotificacionesController],
      providers: [
        {
          provide: NotificacionesService,
          useValue: notificacionesServiceMock,
        },
      ],
    }).compile();

    controller = module.get<NotificacionesController>(
      NotificacionesController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('listar devuelve solo las notificaciones del usuario autenticado', async () => {
    notificacionesServiceMock.listarMias.mockResolvedValue([notificacion]);

    const resultado = await controller.listar(usuario);

    expect(resultado).toEqual([notificacion]);
    expect(notificacionesServiceMock.listarMias).toHaveBeenCalledWith(
      usuario.id,
    );
  });

  it('marcarLeida pasa el id de la notificación y el usuario autenticado', async () => {
    const leida = { ...notificacion, leida: true };
    notificacionesServiceMock.marcarLeida.mockResolvedValue(leida);

    const resultado = await controller.marcarLeida(notificacion.id, usuario);

    expect(resultado).toEqual(leida);
    expect(notificacionesServiceMock.marcarLeida).toHaveBeenCalledWith(
      notificacion.id,
      usuario.id,
    );
  });
});
