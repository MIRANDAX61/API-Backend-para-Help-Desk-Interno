import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { CategoriasService } from './categorias.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CreateCategoriaDto } from './dto/create-categoria.dto.js';
import { UpdateCategoriaDto } from './dto/update-categoria.dto.js';

@ApiTags('Categorías')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('categorias')
export class CategoriasController {
  constructor(
    private readonly categoriasService: CategoriasService,
  ) {}

  // Cualquier usuario autenticado (incluido EMPLEADO) puede consultar.
  @Get()
  @ApiOperation({
    summary: 'Consultar catálogo de categorías',
  })
  findAll() {
    return this.categoriasService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Consultar categoría por ID',
  })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.categoriasService.findOne(id);
  }

  // Solo el personal interno puede administrar el catálogo.
  @Post()
  @Roles('ADMIN', 'AGENTE')
  @ApiOperation({
    summary: 'Crear una categoría (ADMIN/AGENTE)',
  })
  create(@Body() dto: CreateCategoriaDto) {
    return this.categoriasService.create(dto);
  }

  @Patch(':id')
  @Roles('ADMIN', 'AGENTE')
  @ApiOperation({
    summary: 'Editar una categoría (ADMIN/AGENTE)',
  })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCategoriaDto,
  ) {
    return this.categoriasService.update(id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN', 'AGENTE')
  @ApiOperation({
    summary: 'Eliminar una categoría (ADMIN/AGENTE)',
  })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.categoriasService.remove(id);
  }
}
