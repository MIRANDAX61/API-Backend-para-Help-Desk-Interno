import { Module } from "@nestjs/common";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CategoriasModule } from './categorias/categorias.module.js';

@Module({
  imports: [
    PrismaModule,
    UsuariosModule,
    AuthModule,
    CategoriasModule,],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
