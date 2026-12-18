
import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { MetricasController } from './metricas.controller.js';
import { MetricasService } from './metricas.service.js';

describe('MetricasController', () => {
  let controller: MetricasController;

  const metricasServiceMock = {
    obtenerResumen: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MetricasController],
      providers: [
        {
          provide: MetricasService,
          useValue: metricasServiceMock,
        },
      ],
    }).compile();

    controller = module.get<MetricasController>(MetricasController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
