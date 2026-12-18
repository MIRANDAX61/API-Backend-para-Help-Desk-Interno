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

  // Cualquier usuario autenticado (ADMIN, AGENTE o EMPLEADO) puede consultar.
  @Get()
  @ApiOperation({
    summary: 'Consultar catálogo de categorías (ADMIN, AGENTE, EMPLEADO)',
  })
  findAll() {
    return this.categoriasService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Consultar categoría por ID (ADMIN, AGENTE, EMPLEADO)',
  })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.categoriasService.findOne(id);
  }

  // Solo el ADMIN puede administrar el catálogo.
  @Post()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Crear una categoría (solo ADMIN)',
  })
  create(@Body() dto: CreateCategoriaDto) {
    return this.categoriasService.create(dto);
  }

  @Patch(':id')
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Editar una categoría (solo ADMIN)',
  })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCategoriaDto,
  ) {
    return this.categoriasService.update(id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Eliminar una categoría (solo ADMIN)',
  })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.categoriasService.remove(id);
  }
}
