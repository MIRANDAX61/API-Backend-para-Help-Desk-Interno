import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import { vi } from 'vitest';
import { TicketsController } from './tickets.controller.js';
import { TicketsService } from './tickets.service.js';
import { ROLES_KEY } from '../auth/decorators/roles.decorator.js';

function handlerDe(name: string): object {
  const descriptor = Object.getOwnPropertyDescriptor(
    TicketsController.prototype,
    name,
  );
  return (descriptor?.value as object | undefined) ?? {};
}

describe('TicketsController', () => {
  let controller: TicketsController;
  const reflector = new Reflector();

  const ticketsServiceMock = {
    create: vi.fn(),
    findMisTickets: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    cambiarEstado: vi.fn(),
    asignarAgente: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TicketsController],
      providers: [
        {
          provide: TicketsService,
          useValue: ticketsServiceMock,
        },
      ],
    }).compile();

    controller = module.get<TicketsController>(TicketsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('POST /tickets permite ADMIN y EMPLEADO, no AGENTE', () => {
    expect(reflector.get(ROLES_KEY, handlerDe('create'))).toEqual([
      'ADMIN',
      'EMPLEADO',
    ]);
  });

  it('GET /tickets permite EMPLEADO, AGENTE y ADMIN', () => {
    expect(reflector.get(ROLES_KEY, handlerDe('findAll'))).toEqual([
      'EMPLEADO',
      'AGENTE',
      'ADMIN',
    ]);
  });

  it('GET /tickets/:id permite EMPLEADO, AGENTE y ADMIN', () => {
    expect(reflector.get(ROLES_KEY, handlerDe('findOne'))).toEqual([
      'EMPLEADO',
      'AGENTE',
      'ADMIN',
    ]);
  });

  it('findAll pasa al servicio el usuario autenticado (id y rol)', async () => {
    const usuario = { id: 'empleado-id', rol: 'EMPLEADO' };
    ticketsServiceMock.findAll.mockResolvedValue([]);

    await controller.findAll(usuario);

    expect(ticketsServiceMock.findAll).toHaveBeenCalledWith(usuario);
  });

  it('findOne pasa al servicio el id y el usuario autenticado', async () => {
    const usuario = { id: 'empleado-id', rol: 'EMPLEADO' };
    const id = '11111111-1111-4111-8111-111111111111';
    ticketsServiceMock.findOne.mockResolvedValue({ id });

    await controller.findOne(id, usuario);

    expect(ticketsServiceMock.findOne).toHaveBeenCalledWith(id, usuario);
  });
});
