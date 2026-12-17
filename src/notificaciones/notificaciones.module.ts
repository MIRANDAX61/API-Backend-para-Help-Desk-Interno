import { Module } from '@nestjs/common';
import { NotificacionesService } from './notificaciones.service.js';
import { NotificacionesController } from './notificaciones.controller.js';
import { MailService } from './mail.service.js';

@Module({
  controllers: [NotificacionesController],
  providers: [NotificacionesService, MailService],
  exports: [NotificacionesService],
})
export class NotificacionesModule {}
