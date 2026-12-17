import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import { UsuariosService } from './usuarios.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('UsuariosService', () => {
  let service: UsuariosService;

  const usuarioEjemplo = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    nombre: 'Empleado Prueba',
    email: 'empleado@helpdesk.com',
    rol: 'EMPLEADO',
    createdAt: new Date(),
  };

  const prismaMock = {
    usuario: {
      findUnique: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsuariosService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<UsuariosService>(UsuariosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('debería devolver el perfil público del usuario', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue(usuarioEjemplo);

    const resultado = await service.findOne(usuarioEjemplo.id);

    expect(resultado).toEqual(usuarioEjemplo);

    expect(prismaMock.usuario.findUnique).toHaveBeenCalledWith({
      where: { id: usuarioEjemplo.id },
      select: {
        id: true,
        nombre: true,
        email: true,
        rol: true,
        createdAt: true,
      },
    });

    expect(resultado).not.toHaveProperty('passwordHash');
  });

  it('debería lanzar NotFoundException si el usuario no existe', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue(null);

    await expect(
      service.findOne(usuarioEjemplo.id),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});