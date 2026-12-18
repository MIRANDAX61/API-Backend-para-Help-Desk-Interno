
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  Allow,
  IsNotEmpty,
  IsString,
} from 'class-validator';

export class CreateComentarioDto {
  @ApiProperty({
    example: 'Ya revisé el equipo, el problema es la fuente de poder.',
  })
  @IsString()
  @IsNotEmpty()
  texto: string;

  @ApiPropertyOptional({
    description: 'Se ignora. El autor se obtiene del JWT.',
  })
  @Allow()
  autorId?: unknown;

  @ApiPropertyOptional({
    description: 'Se ignora. La fecha la genera el sistema.',
  })
  @Allow()
  createdAt?: unknown;
}
