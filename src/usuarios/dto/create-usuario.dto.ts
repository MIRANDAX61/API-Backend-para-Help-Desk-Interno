import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { RolUsuario } from '../../generated/prisma/enums.js';

export class CreateUsuarioDto {
  @ApiProperty({ example: 'Enrique Alania' })
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiProperty({ example: 'enrique@gmail.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '123456', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ enum: RolUsuario, required: false, default: 'EMPLEADO' })
  @IsOptional()
  @IsEnum(RolUsuario)
  rol?: RolUsuario;
}
