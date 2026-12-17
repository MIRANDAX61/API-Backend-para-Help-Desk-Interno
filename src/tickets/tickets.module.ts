import { Module } from '@nestjs/common';
import { TicketsController } from './tickets.controller.js';
import { TicketsService } from './tickets.service.js';
import { NotificacionesModule } from '../notificaciones/notificaciones.module.js';

@Module({
  imports: [NotificacionesModule],
  controllers: [TicketsController],
  providers: [TicketsService],
})
export class TicketsModule {}
