import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { Prioridad } from '../../generated/prisma/enums.js';

export class CreateTicketDto {
  @ApiProperty({ example: 'No enciende mi computadora' })
  @IsString()
  @IsNotEmpty()
  titulo: string;

  @ApiProperty({ example: 'Desde la mañana no prende, ya revisé el cable.' })
  @IsString()
  @IsNotEmpty()
  descripcion: string;

  @ApiProperty({ example: 'pega-aqui-un-id-de-categoria' })
  @IsUUID()
  categoriaId: string;

  @ApiProperty({ enum: Prioridad, required: false, default: 'MEDIA' })
  @IsOptional()
  @IsEnum(Prioridad)
  prioridad?: Prioridad;
}
