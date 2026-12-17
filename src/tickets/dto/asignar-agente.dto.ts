import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class AsignarAgenteDto {
  @ApiProperty({ example: 'id-de-agente' })
  @IsUUID()
  agenteId: string;
}
