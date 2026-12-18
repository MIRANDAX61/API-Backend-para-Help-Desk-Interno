import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TicketsService } from './tickets.service.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { CambiarEstadoDto } from './dto/cambiar-estado.dto.js';
import { AsignarAgenteDto } from './dto/asignar-agente.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

@ApiTags('Tickets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post() // US-10
  @Roles('ADMIN', 'EMPLEADO')
  @ApiOperation({
    summary: 'Reportar una incidencia o crear ticket (ADMIN, EMPLEADO)',
  })
  create(@Body() dto: CreateTicketDto, @CurrentUser() user: { id: string }) {
    return this.ticketsService.create(dto, user.id);
  }

  @Get('mis')
  @Roles('EMPLEADO', 'AGENTE', 'ADMIN')
  @ApiOperation({
    summary: 'Ver mis propios tickets (ADMIN, AGENTE, EMPLEADO)',
  })
  misTickets(@CurrentUser() user: { id: string }) {
    return this.ticketsService.findMisTickets(user.id);
  }

  @Get()
  @Roles('EMPLEADO', 'AGENTE', 'ADMIN')
  @ApiOperation({
    summary:
      'Listar tickets según el rol: EMPLEADO solo los propios, ADMIN/AGENTE todos (ADMIN, AGENTE, EMPLEADO)',
  })
  findAll(@CurrentUser() user: { id: string; rol: string }) {
    return this.ticketsService.findAll(user);
  }

  @Get(':id')
  @Roles('EMPLEADO', 'AGENTE', 'ADMIN')
  @ApiOperation({
    summary:
      'Ver un ticket por id: ADMIN/AGENTE cualquiera, EMPLEADO solo si es suyo (ADMIN, AGENTE, EMPLEADO)',
  })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: { id: string; rol: string },
  ) {
    return this.ticketsService.findOne(id, user);
  }

  @Patch(':id/estado')
  @Roles('ADMIN', 'AGENTE')
  @ApiOperation({
    summary: 'Cambiar el estado de un ticket (ADMIN, AGENTE)',
  })
  cambiarEstado(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CambiarEstadoDto,
  ) {
    return this.ticketsService.cambiarEstado(id, dto.estado);
  }

  @Patch(':id/asignar')
  @Roles('ADMIN', 'AGENTE')
  @ApiOperation({
    summary: 'Asignar un ticket a un agente (ADMIN, AGENTE)',
  })
  asignar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AsignarAgenteDto,
  ) {
    return this.ticketsService.asignarAgente(id, dto.agenteId);
  }
}
