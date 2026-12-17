import { Module } from '@nestjs/common';
import { ComentariosService } from './comentarios.service.js';
import { ComentariosController } from './comentarios.controller.js';
import { NotificacionesModule } from '../notificaciones/notificaciones.module.js';

@Module({
  imports: [NotificacionesModule],
  providers: [ComentariosService],
  controllers: [ComentariosController],
})
export class ComentariosModule {}
