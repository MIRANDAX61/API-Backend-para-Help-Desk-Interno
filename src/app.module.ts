import { Module } from "@nestjs/common";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CategoriasModule } from './categorias/categorias.module.js';
import { MetricasModule } from './metricas/metricas.module.js';
import { TicketsModule } from './tickets/tickets.module.js';
import { ComentariosModule } from './comentarios/comentarios.module.js';
import { NotificacionesModule } from './notificaciones/notificaciones.module.js';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';
import { SanitizeResponseInterceptor } from './common/interceptors/sanitize-response.interceptor.js';

@Module({
  imports: [
    PrismaModule,
    UsuariosModule,
    AuthModule,
    CategoriasModule,
    MetricasModule,
    TicketsModule,
    ComentariosModule,
    NotificacionesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_INTERCEPTOR, useClass: SanitizeResponseInterceptor },
  ],
})
export class AppModule {}
