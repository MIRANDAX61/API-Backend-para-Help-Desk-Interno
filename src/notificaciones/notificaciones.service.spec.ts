
import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { NotificacionesService } from './notificaciones.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { MailService } from './mail.service.js';

describe('NotificacionesService', () => {
  let service: NotificacionesService;

  const prismaMock = {
    notificacion: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    usuario: {
      findUnique: vi.fn(),
    },
  };

  const mailMock = {
    enviar: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificacionesService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: MailService,
          useValue: mailMock,
        },
      ],
    }).compile();

    service = module.get<NotificacionesService>(
      NotificacionesService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
