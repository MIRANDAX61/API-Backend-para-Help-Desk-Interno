
import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { MetricasService } from './metricas.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('MetricasService', () => {
  let service: MetricasService;

  const prismaMock = {
    ticket: {
      count: vi.fn(),
      groupBy: vi.fn(),
    },
    categoria: {
      findMany: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MetricasService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<MetricasService>(MetricasService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
