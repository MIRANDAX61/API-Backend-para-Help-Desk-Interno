import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateComentarioDto {
  @ApiProperty({
    example: 'Ya revisé el equipo, el problema es la fuente de poder',
  })
  @IsString()
  @IsNotEmpty()
  texto: string;
}
