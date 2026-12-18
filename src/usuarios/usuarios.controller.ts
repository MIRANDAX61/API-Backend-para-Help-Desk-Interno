import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UsuariosService } from './usuarios.service.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { ParseEnumPipe } from '@nestjs/common';
import { RolUsuario } from '../generated/prisma/enums.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

@ApiTags('Usuarios')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Post()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Crear un usuario (solo ADMIN)' })
  create(@Body() dto: CreateUsuarioDto) {
    return this.usuariosService.create(dto);
  }

  @Get()
  @Roles('ADMIN', 'AGENTE')
  @ApiOperation({ summary: 'Listar todos los usuarios (ADMIN, AGENTE)' })
  findAll() {
    return this.usuariosService.findAll();
  }

  @Get('me')
  @Roles('ADMIN', 'AGENTE', 'EMPLEADO')
  @ApiOperation({
    summary: 'Consultar mi perfil (ADMIN, AGENTE, EMPLEADO)',
  })
  findMe(@CurrentUser() usuario: { id: string }) {
    return this.usuariosService.findOne(usuario.id);
  }

  @Get(':id')
  @Roles('ADMIN', 'AGENTE')
  @ApiOperation({ summary: 'Obtener un usuario por id (ADMIN, AGENTE)' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.usuariosService.findOne(id);
  }

  @Get('rol/:rol')
  @Roles('ADMIN', 'AGENTE')
  @ApiOperation({ summary: 'Listar usuarios por rol (ADMIN, AGENTE)' })
  findByRol(@Param('rol', new ParseEnumPipe(RolUsuario)) rol: RolUsuario) {
    return this.usuariosService.findByRol(rol);
  }
}
