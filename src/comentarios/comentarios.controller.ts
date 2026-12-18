import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ComentariosService } from './comentarios.service.js';
import { CreateComentarioDto } from './dto/create-comentario.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

@ApiTags('Comentarios')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tickets/:ticketId/comentarios')
export class ComentariosController {
  constructor(private readonly comentariosService: ComentariosService) {}

  
  @Post()
  @Roles('EMPLEADO', 'AGENTE')
  @ApiOperation({ summary: 'Comentar en un ticket (EMPLEADO, AGENTE)' })
  crear(
    @Param('ticketId', ParseUUIDPipe) ticketId: string,
    @Body() dto: CreateComentarioDto,
    @CurrentUser() user: { id: string; rol: string },
  ) {
    return this.comentariosService.crear(
      ticketId,
      user.id,
      user.rol,
      dto.texto,
    );
  }


  @Get()
  @Roles('EMPLEADO', 'AGENTE', 'ADMIN')
  @ApiOperation({
    summary:
      'Ver el historial de comentarios de un ticket (ADMIN, AGENTE, EMPLEADO)',
  })
  listar(@Param('ticketId', ParseUUIDPipe) ticketId: string) {
    return this.comentariosService.listarPorTicket(ticketId);
  }
}
