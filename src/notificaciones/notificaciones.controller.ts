import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { NotificacionesService } from './notificaciones.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

@ApiTags('Notificaciones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('notificaciones')
export class NotificacionesController {
  constructor(
    private readonly notificacionesService: NotificacionesService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Listar mis notificaciones (ADMIN, AGENTE, EMPLEADO)',
  })
  listar(@CurrentUser() user: { id: string }) {
    return this.notificacionesService.listarMias(user.id);
  }

  @Patch(':id/leida')
  @ApiOperation({
    summary: 'Marcar una notificación como leída (ADMIN, AGENTE, EMPLEADO)',
  })
  marcarLeida(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.notificacionesService.marcarLeida(id, user.id);
  }
}
