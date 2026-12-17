import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { EstadoTicket } from '../../generated/prisma/enums.js';

export class CambiarEstadoDto {
  @ApiProperty({ enum: EstadoTicket, example: 'EN_PROCESO' })
  @IsEnum(EstadoTicket)
  estado: EstadoTicket;
}
